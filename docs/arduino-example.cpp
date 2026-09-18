/**
 * ==================================================================================
 * Firmware de ejemplo: ESP32 -> API SafePlace (sin Firebase).
 *
 * Bibliotecas: WiFiManager, DHT sensor library, ArduinoJson (opcional no requerido).
 *
 * 1. Abre Vinculación en el dashboard y copia DEVICE_TOKEN.
 * 2. Pega el token abajo y define API_BASE con la URL pública (HTTPS en producción).
 * 3. El dispositivo envía JSON cada 3 s y lee umbrales cada 60 s.
 * ==================================================================================
 */
#include <Arduino.h>
#include <WiFi.h>
#include <WiFiManager.h>
#include <HTTPClient.h>
#include <WiFiClientSecure.h>
#include "DHT.h"
#include "time.h"

// ===============================================================
// 1. CONFIGURACIÓN DE USUARIO Y WIFI
// ===============================================================
#define DEVICE_TOKEN "PASTE_YOUR_DEVICE_TOKEN_HERE"
#define API_BASE "https://TU-DOMINIO.com"

// Credenciales manuales removidas. Ahora WiFiManager gestiona las conexiones y almacenamiento interno.

// ===============================================================
// 2. CONFIGURACIÓN DE API
// ===============================================================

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
// 4. UMBRALES Y LÓGICA DE EVENTOS (se actualizan desde el API)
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
void fetchThresholdsFromServer();
void connectToWiFi();
bool httpGet(const String& url, String& response);
bool httpPost(const String& url, const String& payload, String& response);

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

    Serial.println("Configurando reloj NTP...");
    configTime(0, 0, "pool.ntp.org", "time.nist.gov");
    fetchThresholdsFromServer();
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

bool httpConfigured() {
    return strnlen(DEVICE_TOKEN, 80) > 8 && strcmp(DEVICE_TOKEN, "PASTE_YOUR_DEVICE_TOKEN_HERE") != 0;
}

bool httpGet(const String& url, String& response) {
    HTTPClient http;
    int code = -1;
    if (url.startsWith("https://")) {
        WiFiClientSecure client;
        client.setInsecure();
        http.begin(client, url);
        http.addHeader("X-Device-Token", DEVICE_TOKEN);
        code = http.GET();
        response = http.getString();
        http.end();
    } else {
        http.begin(url);
        http.addHeader("X-Device-Token", DEVICE_TOKEN);
        code = http.GET();
        response = http.getString();
        http.end();
    }
    return code >= 200 && code < 300;
}

bool httpPost(const String& url, const String& payload, String& response) {
    HTTPClient http;
    int code = -1;
    if (url.startsWith("https://")) {
        WiFiClientSecure client;
        client.setInsecure();
        http.begin(client, url);
        http.addHeader("Content-Type", "application/json");
        http.addHeader("X-Device-Token", DEVICE_TOKEN);
        code = http.POST(payload);
        response = http.getString();
        http.end();
    } else {
        http.begin(url);
        http.addHeader("Content-Type", "application/json");
        http.addHeader("X-Device-Token", DEVICE_TOKEN);
        code = http.POST(payload);
        response = http.getString();
        http.end();
    }
    return code >= 200 && code < 300;
}

float jsonNumber(const String& payload, const char* fieldName, float fallback) {
    String searchKey = "\"" + String(fieldName) + "\":";
    int startIndex = payload.indexOf(searchKey);
    if (startIndex == -1) return fallback;
    startIndex += searchKey.length();
    return payload.substring(startIndex).toFloat();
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


void fetchThresholdsFromServer() {
    if (!httpConfigured()) {
        Serial.println("Configura DEVICE_TOKEN antes de pedir umbrales.");
        return;
    }
    String payload;
    String url = String(API_BASE) + "/api/device/thresholds";
    Serial.println("Obteniendo umbrales: " + url);
    if (!httpGet(url, payload)) {
        Serial.println("Error al obtener umbrales.");
        Serial.println(payload);
        return;
    }

    soundThresholdLow = jsonNumber(payload, "soundThresholdLow", soundThresholdLow);
    soundThresholdMedium = jsonNumber(payload, "soundThresholdMedium", soundThresholdMedium);
    tempThresholdVerde = jsonNumber(payload, "temperatureThresholdVerde", tempThresholdVerde);
    tempThresholdNaranja = jsonNumber(payload, "temperatureThresholdNaranja", tempThresholdNaranja);
    lightThresholdLow = jsonNumber(payload, "lightThresholdLow", lightThresholdLow);
    lightThresholdMedium = jsonNumber(payload, "lightThresholdMedium", lightThresholdMedium);
    orangeSoundEventCountThreshold = (int) jsonNumber(payload, "orangeSoundEventCount", orangeSoundEventCountThreshold);
    redSoundEventCountThreshold = (int) jsonNumber(payload, "redSoundEventCount", redSoundEventCountThreshold);
    timeBetweenEventsMillis = (long) jsonNumber(payload, "timeBetweenEvents", timeBetweenEventsMillis);
    orangeBlockDurationMillis = (long) jsonNumber(payload, "orangeBlockDuration", orangeBlockDurationMillis);
    redBlockDurationMillis = (long) jsonNumber(payload, "redBlockDuration", redBlockDurationMillis);
    orangeLightEventCountThreshold = (int) jsonNumber(payload, "orangeLightEventCount", orangeLightEventCountThreshold);
    redLightEventCountThreshold = (int) jsonNumber(payload, "redLightEventCount", redLightEventCountThreshold);
    timeBetweenLightEventsMillis = (long) jsonNumber(payload, "timeBetweenLightEvents", timeBetweenLightEventsMillis);
    orangeLightBlockDurationMillis = (long) jsonNumber(payload, "orangeLightBlockDuration", orangeLightBlockDurationMillis);
    redLightBlockDurationMillis = (long) jsonNumber(payload, "redLightBlockDuration", redLightBlockDurationMillis);
    Serial.println("Umbrales actualizados desde el servidor.");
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

    if (httpConfigured() && currentMillis - fetchConfigPrevMillis >= fetchConfigInterval) {
        fetchConfigPrevMillis = currentMillis;
        fetchThresholdsFromServer();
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

        // --- 6. ENVÍO DE DATOS AL API ---
        if (httpConfigured()) {
            String content = "{"
                         "\"temperature\":" + String(temperature, 1) + ","
                         "\"humidity\":" + String(humidity, 1) + ","
                         "\"soundLevel\":" + String(soundLevel) + ","
                         "\"lightLevel\":" + String(lightLevel) + ","
                         "\"ledStatus\":" + String(currentLedStatus) + ","
                         "\"orangeSoundEvents\":" + String(currentOrangeSoundEvents) + ","
                         "\"redSoundEvents\":" + String(currentRedSoundEvents) + ","
                         "\"orangeLightEvents\":" + String(currentOrangeLightEvents) + ","
                         "\"redLightEvents\":" + String(currentRedLightEvents) + ","
                         "\"blockTimeRemaining\":" + String(blockTimeRemaining) + ","
                         "\"timestamp\":\"" + getTimestamp() + "\""
                         "}";
            String response;
            if (!httpPost(String(API_BASE) + "/api/device/sensor", content, response)) {
                Serial.println("Fallo al enviar telemetría:");
                Serial.println(response);
            }
        }
        
        // --- 7. CONTROL DE HARDWARE ---
        digitalWrite(LED_VERDE_PIN, currentLedStatus == 1 ? HIGH : LOW);
        digitalWrite(LED_NARANJA_PIN, currentLedStatus == 2 ? HIGH : LOW);
        digitalWrite(LED_ROJO_PIN, currentLedStatus == 3 ? HIGH : LOW);
    }
}
