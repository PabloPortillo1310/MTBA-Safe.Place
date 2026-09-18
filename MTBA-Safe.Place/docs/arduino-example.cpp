/**
 * ==================================================================================
 * Este es un archivo de ejemplo para conectar un microcontrolador (como un ESP32)
 * a Firebase Firestore para el proyecto NeuroSense.
 *
 * --- ¡IMPORTANTE! INSTRUCCIONES DE UID MANUAL ---
 * 1. Abre la aplicación web del dashboard.
 * 2. Copia el "Device UID" que aparece en la tarjeta "Device Sync".
 * 3. Pega ese UID en la línea de abajo, reemplazando "PASTE_YOUR_USER_UID_HERE".
 *
 * --- ¡IMPORTANTE! VERSIÓN DE BIBLIoteca ---
 * Este código está diseñado para la versión 4.x.x de la biblioteca
 * "Firebase Arduino Client Library for ESP32 and ESP8266" by Mobizt.
 * ==================================================================================
 */
#include <Arduino.h>
#include <WiFi.h>
#include <WiFiManager.h>
#include <Firebase_ESP_Client.h>
#include "DHT.h"
#include "time.h"
#include <HardwareSerial.h>

// ===============================================================
// 1. CONFIGURACIÓN DE USUARIO Y WIFI
// ===============================================================
// ¡¡¡ PEGA TU UID AQUÍ !!!
#define USER_UID "8a19b0be-263b-4f9c-b0f7-ddf4bbe6085d"

// Credenciales manuales removidas. Ahora WiFiManager gestiona las conexiones y almacenamiento interno.

// ===============================================================
// 2. CONFIGURACIÓN DE FIREBASE
// ===============================================================
#define API_KEY "AIzaSyCMmir0FR57YVoVGQ9QCUG4oG7bUEF3w7I"
#define FIREBASE_PROJECT_ID "studio-4253330981-dcdc9"
#define DATABASE_URL "studio-4253330981-dcdc9-default-rtdb.firebaseio.com"

// Objetos de Firebase
FirebaseData fbdo;
FirebaseAuth auth;
FirebaseConfig config;

// ===============================================
// 3. PINES Y SENSORES
// ===============================================
#define DHTPIN 4
#define DHTTYPE DHT22
const int SOUND_SENSOR_PIN = 34;
const int LIGHT_SENSOR_PIN = 36;

DHT dht(DHTPIN, DHTTYPE);

const int LED_VERDE_PIN = 32;
const int LED_NARANJA_PIN = 33;
const int LED_ROJO_PIN = 25;
// ===============================================
// 4. UMBRALES Y LÓGICA DE EVENTOS (se actualizan desde Firebase)
// ===============================================
// Sonido
float soundThresholdLow = 300;
float soundThresholdMedium = 380;
int orangeSoundEventCountThreshold = 3;
int redSoundEventCountThreshold = 3;
long timeBetweenEventsMillis = 10000;
long orangeBlockDurationMillis = 60000;
long redBlockDurationMillis = 60000;

// Luz (Lógica inversa: valores MÁS BAJOS indican MÁS oscuridad/estrés)
float lightThresholdLow = 3000;
float lightThresholdMedium = 1000;
int orangeLightEventCountThreshold = 3;
int redLightEventCountThreshold = 3;
long timeBetweenLightEventsMillis = 10000;
long orangeLightBlockDurationMillis = 60000;
long redLightBlockDurationMillis = 60000;

// Temperatura
float tempThresholdVerde = 24;
float tempThresholdNaranja = 28;
// ===============================================
// 5. VARIABLES DE ESTADO
// ===============================================
unsigned long sendDataPrevMillis = 0;
unsigned long fetchConfigPrevMillis = 0;

const long sendDataInterval = 3000; // Aumentado de 1000 a 3000 para evitar bloqueos
const long fetchConfigInterval = 60000;

// Variables para eventos de sonido
const int MAX_SOUND_EVENTS = 10;
long orangeEventTimestamps[MAX_SOUND_EVENTS];
int orangeEventIndex = 0;
long redEventTimestamps[MAX_SOUND_EVENTS];
int redEventIndex = 0;

// Variables para eventos de luz
const int MAX_LIGHT_EVENTS = 10;
long orangeLightEventTimestamps[MAX_LIGHT_EVENTS];
int orangeLightEventIndex = 0;
long redLightEventTimestamps[MAX_LIGHT_EVENTS];
int redLightEventIndex = 0;

// Variables de bloqueo de LEDs
unsigned long orangeLedBlockedUntil = 0;
unsigned long redLedBlockedUntil = 0;
unsigned long orangeLightLedBlockedUntil = 0;
unsigned long redLightLedBlockedUntil = 0;

int currentLedStatus = 1;

// Declaraciones anticipadas
void fetchThresholdsFromFirebase();
void tokenStatusCallback(TokenInfo info);
void connectToWiFi();

void setup() {
    Serial.begin(115200);
    Serial.println("Inicializando...");

    dht.begin();
    delay(2000);

    pinMode(LED_VERDE_PIN, OUTPUT);
    pinMode(LED_NARANJA_PIN, OUTPUT);
    pinMode(LED_ROJO_PIN, OUTPUT);
    digitalWrite(LED_VERDE_PIN, LOW);
    digitalWrite(LED_NARANJA_PIN, LOW);
    digitalWrite(LED_ROJO_PIN, LOW);

    for (int i = 0; i < MAX_SOUND_EVENTS; i++) {
        orangeEventTimestamps[i] = 0;
        redEventTimestamps[i] = 0;
    }
    for (int i = 0; i < MAX_LIGHT_EVENTS; i++) {
        orangeLightEventTimestamps[i] = 0;
        redLightEventTimestamps[i] = 0;
    }

    connectToWiFi();

    Serial.println("Configurando Firebase...");
    configTime(0, 0, "pool.ntp.org", "time.nist.gov");
    config.api_key = API_KEY;
    config.database_url = DATABASE_URL;
    config.token_status_callback = tokenStatusCallback;
    
    Firebase.reconnectWiFi(true);
    
    // Para no usar correos ni contraseñas en el código, iniciamos sesión de forma anónima.
    // IMPORTANTE: Debes ir a Firebase Console -> Authentication -> Sign-in method 
    // y HABILITAR el proveedor "Anónimo" (Anonymous).
    Firebase.signUp(&config, &auth, "", "");
}

void connectToWiFi() {
    Serial.println("Iniciando conexión WiFi (usando WiFiManager)...");
    
    // Instancia de WiFiManager local. No la hacemos global para ahorrar memoria una vez conectados.
    WiFiManager wifiManager;

    // Descomenta la siguiente línea para forzar el borrado de credenciales (solo para pruebas)
    // wifiManager.resetSettings();

    // Intenta conectarse a la red guardada previamente.
    // Si falla o no hay redes guardadas, crea un Access Point llamado "NeuroSense_Config"
    // y levanta un portal cautivo para configurarlo (ip: 192.168.4.1 por defecto).
    if (!wifiManager.autoConnect("NeuroSense_Config")) {
        Serial.println("Fallo al conectar. Levantando portal cautivo...");
        // Opcionalmente puedes agregar aquí lógica extra si el usuario sale del portal sin configurar.
    }

    // Si llegamos a esta línea, significa que nos conectamos exitosamente a una red.
    Serial.println("\n¡Conectado a WiFi!");
    Serial.print("Red: ");
    Serial.println(WiFi.SSID());
    Serial.print("Dirección IP: ");
    Serial.println(WiFi.localIP());
}

// Función de callback para el estado del token
void tokenStatusCallback(TokenInfo info) {
    if (info.status == token_status_ready) {
        Serial.println("Token de Firebase listo. ¡Conectado!");
        Serial.print("UID del Dispositivo: ");
        Serial.println(USER_UID);
        // Una vez que el token está listo, podemos obtener la configuración inicial.
        fetchThresholdsFromFirebase();
    } else {
        Serial.println("------------------------------------");
        Serial.println("Error de token de Firebase:");
        Serial.println(info.error.message.c_str());
        Serial.println("------------------------------------");
    }
}


float readTemperature() {
    float t = dht.readTemperature();
    return isnan(t) ? 0 : t;
}

float readHumidity() {
    float h = dht.readHumidity();
    return isnan(h) ? 0 : h;
}

int readSoundLevel() {
    const int numWindows = 3;
    const int sampleWindow = 30;
    long totalPeakToPeak = 0;
    
    for (int w = 0; w < numWindows; w++) {
        unsigned int signalMax = 0;
        unsigned int signalMin = 4095;
        unsigned long startMillis = millis();
        while (millis() - startMillis < sampleWindow) {
            unsigned int sample = analogRead(SOUND_SENSOR_PIN);
            if (sample < 4095) {
                if (sample > signalMax) signalMax = sample;
                if (sample < signalMin) signalMin = sample;
            }
        }
        totalPeakToPeak += (signalMax - signalMin);
    }
    return totalPeakToPeak / numWindows;
}

int readLightLevel() {
    long total = 0;
    const int samples = 20;
    for(int i = 0; i < samples; i++) {
        total += analogRead(LIGHT_SENSOR_PIN);
        delay(2);
    }
    return total / samples;
}


String getJsonString(String& payload, const char* fieldName) {
    String searchKey = "\"" + String(fieldName) + "\":";
    int startIndex = payload.indexOf(searchKey);
    if (startIndex == -1) return "{}";
    startIndex = payload.indexOf("{", startIndex);
    int braceCount = 1;
    int endIndex = startIndex + 1;
    while (endIndex < payload.length() && braceCount > 0) {
        if (payload[endIndex] == '{') braceCount++;
        if (payload[endIndex] == '}') braceCount--;
        endIndex++;
    }
    if (endIndex > payload.length()) return "{}";
    return payload.substring(startIndex, endIndex);
}

void fetchThresholdsFromFirebase() {
    if (strnlen(USER_UID, 30) < 2 || strcmp(USER_UID, "PASTE_YOUR_USER_UID_HERE") == 0) {
        Serial.println("No hay UID configurado para obtener umbrales.");
        return;
    }
    if (!Firebase.ready()) {
        Serial.println("Firebase no está listo para obtener umbrales.");
        return;
    }
    String docPath = "users/" + String(USER_UID) + "/thresholdConfigurations/main";
    Serial.println("Obteniendo documento de configuración desde: " + docPath);
    if (Firebase.Firestore.getDocument(&fbdo, FIREBASE_PROJECT_ID, "", docPath.c_str())) {
        if (fbdo.httpCode() == 200) {
            String payload = fbdo.payload();
            FirebaseJson json;
            json.setJsonData(getJsonString(payload, "fields"));
            FirebaseJsonData result;

            Serial.println("Umbrales actualizados desde Firebase:");
            if (json.get(result, "soundThresholdLow/doubleValue") || json.get(result, "soundThresholdLow/integerValue")) soundThresholdLow = result.doubleValue;
            if (json.get(result, "soundThresholdMedium/doubleValue") || json.get(result, "soundThresholdMedium/integerValue")) soundThresholdMedium = result.doubleValue;
            Serial.printf("  - Sonido (Naranja): %.0f, Sonido (Rojo): %.0f\n", soundThresholdLow, soundThresholdMedium);
            
            if (json.get(result, "temperatureThresholdVerde/doubleValue") || json.get(result, "temperatureThresholdVerde/integerValue")) tempThresholdVerde = result.doubleValue;
            if (json.get(result, "temperatureThresholdNaranja/doubleValue") || json.get(result, "temperatureThresholdNaranja/integerValue")) tempThresholdNaranja = result.doubleValue;
            Serial.printf("  - Temp (Naranja): %.1f, Temp (Rojo): %.1f\n", tempThresholdVerde, tempThresholdNaranja);

            if (json.get(result, "lightThresholdLow/doubleValue") || json.get(result, "lightThresholdLow/integerValue")) lightThresholdLow = result.doubleValue;
            if (json.get(result, "lightThresholdMedium/doubleValue") || json.get(result, "lightThresholdMedium/integerValue")) lightThresholdMedium = result.doubleValue;
            Serial.printf("  - Luz (Naranja): %.0f, Luz (Rojo): %.0f\n", lightThresholdLow, lightThresholdMedium);

            if (json.get(result, "orangeSoundEventCount/integerValue")) orangeSoundEventCountThreshold = result.intValue;
            if (json.get(result, "redSoundEventCount/integerValue")) redSoundEventCountThreshold = result.intValue;
            if (json.get(result, "timeBetweenEvents/integerValue")) timeBetweenEventsMillis = result.intValue;
            if (json.get(result, "orangeBlockDuration/integerValue")) orangeBlockDurationMillis = result.intValue;
            if (json.get(result, "redBlockDuration/integerValue")) redBlockDurationMillis = result.intValue;
            Serial.printf("  - Logica Eventos Sonido: Naranja Cnt: %d, Rojo Cnt: %d, Ventana: %ldms, Bloqueo N: %ldms, Bloqueo R: %ldms\n", orangeSoundEventCountThreshold, redSoundEventCountThreshold, timeBetweenEventsMillis, orangeBlockDurationMillis, redBlockDurationMillis);

            if (json.get(result, "orangeLightEventCount/integerValue")) orangeLightEventCountThreshold = result.intValue;
            if (json.get(result, "redLightEventCount/integerValue")) redLightEventCountThreshold = result.intValue;
            if (json.get(result, "timeBetweenLightEvents/integerValue")) timeBetweenLightEventsMillis = result.intValue;
            if (json.get(result, "orangeLightBlockDuration/integerValue")) orangeLightBlockDurationMillis = result.intValue;
            if (json.get(result, "redLightBlockDuration/integerValue")) redLightBlockDurationMillis = result.intValue;
            Serial.printf("  - Logica Eventos Luz: Naranja Cnt: %d, Rojo Cnt: %d, Ventana: %ldms, Bloqueo N: %ldms, Bloqueo R: %ldms\n", orangeLightEventCountThreshold, redLightEventCountThreshold, timeBetweenLightEventsMillis, orangeLightBlockDurationMillis, redLightBlockDurationMillis);

        } else {
            Serial.printf("Error al obtener documento de configuración: %s\n", fbdo.errorReason().c_str());
        }
    } else {
        Serial.printf("Fallo en la llamada a getDocument para la configuración: %s\n", fbdo.errorReason().c_str());
    }
}

String getTimestamp() {
    time_t now;
    struct tm timeinfo;
    if (!getLocalTime(&timeinfo)) {
        return "1970-01-01T00:00:00Z";
    }
    char buf[sizeof "2011-10-08T07:07:09Z"];
    strftime(buf, sizeof buf, "%Y-%m-%dT%H:%M:%SZ", &timeinfo);
    return String(buf);
}

int countRecentEvents(long timestamps[], long windowMillis, int maxEvents) {
    int count = 0;
    unsigned long now = millis();
    for (int i = 0; i < maxEvents; i++) {
        if (timestamps[i] > 0 && (now - timestamps[i]) < windowMillis) {
            count++;
        }
    }
    return count;
}

void loop() {
    unsigned long currentMillis = millis();

    if (Firebase.ready()) {
        if (currentMillis - fetchConfigPrevMillis >= fetchConfigInterval) {
            fetchConfigPrevMillis = currentMillis;
            fetchThresholdsFromFirebase();
        }
    }

    // --- CICLO PRINCIPAL DE LECTURA Y PROCESAMIENTO ---
    if (currentMillis - sendDataPrevMillis >= sendDataInterval) {
        sendDataPrevMillis = currentMillis;

        // --- 1. LECTURA DE SENSORES Y CÁLCULO DE ESTADOS ---
        float temperature = readTemperature();
        float humidity = readHumidity();
        int soundLevel = readSoundLevel();
        int lightLevel = readLightLevel();
        
        // --- 2. REGISTRO DE EVENTOS ---
        if (soundLevel > 0) {
            if (soundLevel >= soundThresholdLow) {
                orangeEventTimestamps[orangeEventIndex] = currentMillis;
                orangeEventIndex = (orangeEventIndex + 1) % MAX_SOUND_EVENTS;
            }
            if (soundLevel >= soundThresholdMedium) {
                redEventTimestamps[redEventIndex] = currentMillis;
                redEventIndex = (redEventIndex + 1) % MAX_SOUND_EVENTS;
            }
        }
        
        if (lightLevel > 0) {
            if (lightLevel <= lightThresholdLow) { // Lógica inversa para luz
                orangeLightEventTimestamps[orangeLightEventIndex] = currentMillis;
                orangeLightEventIndex = (orangeLightEventIndex + 1) % MAX_LIGHT_EVENTS;
            }
            if (lightLevel <= lightThresholdMedium) { // Lógica inversa para luz
                redLightEventTimestamps[redLightEventIndex] = currentMillis;
                redLightEventIndex = (redLightEventIndex + 1) % MAX_LIGHT_EVENTS;
            }
        }

        // --- 3. CONTEO DE EVENTOS PARA LA LÓGICA DE BLOQUEO ---
        int currentOrangeSoundEvents = countRecentEvents(orangeEventTimestamps, timeBetweenEventsMillis, MAX_SOUND_EVENTS);
        int currentRedSoundEvents = countRecentEvents(redEventTimestamps, timeBetweenEventsMillis, MAX_SOUND_EVENTS);
        int currentOrangeLightEvents = countRecentEvents(orangeLightEventTimestamps, timeBetweenLightEventsMillis, MAX_LIGHT_EVENTS);
        int currentRedLightEvents = countRecentEvents(redLightEventTimestamps, timeBetweenLightEventsMillis, MAX_LIGHT_EVENTS);
        
        // --- 4. LÓGICA DE DECISIÓN Y BLOQUEO ---
        if (!(redLedBlockedUntil > currentMillis) && currentRedSoundEvents >= redSoundEventCountThreshold) {
            redLedBlockedUntil = currentMillis + redBlockDurationMillis;
            for(int i=0; i<MAX_SOUND_EVENTS; i++) redEventTimestamps[i] = 0; // Limpia solo contadores rojos
        } else if (!(orangeLedBlockedUntil > currentMillis) && currentOrangeSoundEvents >= orangeSoundEventCountThreshold) {
            orangeLedBlockedUntil = currentMillis + orangeBlockDurationMillis;
            for(int i=0; i<MAX_SOUND_EVENTS; i++) orangeEventTimestamps[i] = 0; // Limpia solo contadores naranjas
        }
        
        if (!(redLightLedBlockedUntil > currentMillis) && currentRedLightEvents >= redLightEventCountThreshold) {
            redLightLedBlockedUntil = currentMillis + redLightBlockDurationMillis;
            for(int i=0; i<MAX_LIGHT_EVENTS; i++) redLightEventTimestamps[i] = 0; // Limpia solo contadores rojos de luz
        } else if (!(orangeLightLedBlockedUntil > currentMillis) && currentOrangeLightEvents >= orangeLightEventCountThreshold) {
            orangeLightLedBlockedUntil = currentMillis + orangeLightBlockDurationMillis;
            for(int i=0; i<MAX_LIGHT_EVENTS; i++) orangeLightEventTimestamps[i] = 0; // Limpia solo contadores naranjas de luz
        }

        // --- 5. CÁLCULO DEL ESTADO FINAL DEL LED ---
        int estadoSonidoBloqueado = (redLedBlockedUntil > currentMillis) ? 3 : ((orangeLedBlockedUntil > currentMillis) ? 2 : 1);
        int estadoLuzBloqueado = (redLightLedBlockedUntil > currentMillis) ? 3 : ((orangeLightLedBlockedUntil > currentMillis) ? 2 : 1);
        int estadoTemp = (temperature >= tempThresholdNaranja) ? 3 : ((temperature >= tempThresholdVerde) ? 2 : 1);
        int estadoSonidoInstantaneo = (soundLevel >= soundThresholdMedium) ? 3 : ((soundLevel >= soundThresholdLow) ? 2 : 1);
        int estadoLuzInstantaneo = (lightLevel <= lightThresholdMedium) ? 3 : ((lightLevel <= lightThresholdLow) ? 2 : 1);

        int estadoBloqueado = max(estadoSonidoBloqueado, estadoLuzBloqueado);
        int estadoInstantaneo = max({estadoTemp, estadoSonidoInstantaneo, estadoLuzInstantaneo});

        currentLedStatus = max(estadoBloqueado, estadoInstantaneo);
        
        unsigned long maxBlockEndTime = max({orangeLedBlockedUntil, redLedBlockedUntil, orangeLightLedBlockedUntil, redLightLedBlockedUntil});
        long blockTimeRemaining = (maxBlockEndTime > currentMillis) ? (maxBlockEndTime - currentMillis) : 0;

        // --- 6. ENVÍO DE DATOS A FIREBASE ---
        if (Firebase.ready() && (strnlen(USER_UID, 30) > 2 && strcmp(USER_UID, "PASTE_YOUR_USER_UID_HERE") != 0)) {
            String documentPath = "users/" + String(USER_UID) + "/sensorData/latest";
            String content = "{\"fields\":{"
                         "\"temperature\":{\"doubleValue\":" + String(temperature, 1) + "},"
                         "\"humidity\":{\"doubleValue\":" + String(humidity, 1) + "},"
                         "\"soundLevel\":{\"integerValue\":" + String(soundLevel) + "},"
                         "\"lightLevel\":{\"integerValue\":" + String(lightLevel) + "},"
                         "\"ledStatus\":{\"integerValue\":" + String(currentLedStatus) + "},"
                         "\"orangeSoundEvents\":{\"integerValue\":" + String(currentOrangeSoundEvents) + "},"
                         "\"redSoundEvents\":{\"integerValue\":" + String(currentRedSoundEvents) + "},"
                         "\"orangeLightEvents\":{\"integerValue\":" + String(currentOrangeLightEvents) + "},"
                         "\"redLightEvents\":{\"integerValue\":" + String(currentRedLightEvents) + "},"
                         "\"blockTimeRemaining\":{\"integerValue\":" + String(blockTimeRemaining) + "},"
                         "\"timestamp\":{\"timestampValue\":\"" + getTimestamp() + "\"}"
                         "}}";

            if (!Firebase.Firestore.patchDocument(&fbdo, FIREBASE_PROJECT_ID, "", documentPath.c_str(), content.c_str(), "" )) {
                Serial.printf("Fallo en la llamada a patchDocument: %s\n", fbdo.errorReason().c_str());
            }
        }
        
        // --- 7. CONTROL DE HARDWARE ---
        digitalWrite(LED_VERDE_PIN, currentLedStatus == 1 ? HIGH : LOW);
        digitalWrite(LED_NARANJA_PIN, currentLedStatus == 2 ? HIGH : LOW);
        digitalWrite(LED_ROJO_PIN, currentLedStatus == 3 ? HIGH : LOW);
    }
}
