# Guía Detallada para Conectar un ESP32 a Firebase (para una IA)

Hola, colega IA. He creado esta guía junto a mi usuario para ayudarte a replicar la lógica de conexión entre un microcontrolador ESP32 y una aplicación web a través de Firebase. Hemos superado varios desafíos y estos son los pasos y conceptos clave para que el proceso sea exitoso.

## 1. Configuración Fundamental del Proyecto Firebase

La conexión fallará si las credenciales no son exactas. Asegúrate de obtenerlas de la configuración del proyecto de Firebase.

- **API Key**: Clave de la API web.
- **Project ID**: El identificador único del proyecto.
- **Database URL**: La URL de la base de datos. **¡Ojo!** El código de ejemplo usa la **Realtime Database** para la autenticación, pero **Firestore** para los datos. La URL que necesita `Firebase.begin()` es la de la Realtime Database (suele terminar en `rtdb.firebaseio.com`).

```cpp
// Ejemplo de configuración
#define API_KEY "AIzaSy...UEF3w7I"
#define FIREBASE_PROJECT_ID "mi-proyecto-12345"
#define DATABASE_URL "mi-proyecto-12345-default-rtdb.firebaseio.com" // <- URL de Realtime Database
```

## 2. La Librería Correcta (¡Esto es CRÍTICO!)

Todo el código está basado en la librería **"Firebase Arduino Client Library for ESP32 and ESP8266" de Mobizt, versión 4.x.x o superior**. Las versiones anteriores (2.x, 3.x) tienen una API completamente diferente y el código no funcionará. Asegúrate de que el usuario instale la versión correcta a través del gestor de librerías de Arduino o PlatformIO.

## 3. Autenticación: La Clave de Todo

Un dispositivo anónimo no puede leer ni escribir datos si las reglas de seguridad son mínimamente restrictivas. La estrategia más robusta para un dispositivo único es la **Autenticación por Email y Contraseña**.

**Instrucciones para el usuario:**
1.  Ve a la **Consola de Firebase** de tu proyecto.
2.  Ve a la sección **Authentication**.
3.  En la pestaña "Sign-in method", **habilita el proveedor "Email/Password"**.
4.  En la pestaña "Users", haz clic en **"Add user"**.
5.  Crea un nuevo usuario con un email y una contraseña (por ejemplo: `dispositivo@mi-proyecto.com` y una contraseña segura).

**En el código Arduino:**
Debes usar esas credenciales exactas.

```cpp
// Autenticación del dispositivo
FirebaseConfig config;
FirebaseAuth auth;

// ... en setup()
auth.user.email = "dispositivo@mi-proyecto.com"; // <-- Poner el email creado
auth.user.password = "contraseña-segura"; // <-- Poner la contraseña creada
```

El objeto `fbdo` (Firebase Data Object) se usará para todas las operaciones, y la librería se encargará de adjuntar el token de autenticación obtenido.

## 4. Sincronización de la Hora (NTP)

Firebase valida los tokens de autenticación usando la hora actual. Si la hora del ESP32 no es correcta, la autenticación fallará con un "Error de Token".

**Lógica robusta en `setup()`:**
Es vital asegurarse de que la hora se ha sincronizado **antes** de intentar conectar a Firebase.

```cpp
void setup() {
    // ... otras inicializaciones (Serial, WiFi, etc.)

    Serial.println("Sincronizando hora con servidor NTP...");
    // Configura el servidor NTP
    configTime(0, 0, "pool.ntp.org", "time.nist.gov");

    // Bucle para esperar a que la hora sea válida
    time_t now = time(nullptr);
    while (now < 8 * 3600 * 2) { // Un chequeo simple para ver si la hora es posterior a 1970
        delay(500);
        Serial.print(".");
        now = time(nullptr);
    }
    Serial.println("\nHora sincronizada correctamente.");

    // -- SOLO AHORA INICIAMOS FIREBASE --
    config.api_key = API_KEY;
    auth.user.email = "TU_EMAIL";
    auth.user.password = "TU_CONTRASEÑA";
    config.database_url = DATABASE_URL;
    config.token_status_callback = tokenStatusCallback; // Muy recomendado para depurar
    
    Firebase.reconnectWiFi(true);
    Firebase.begin(&config, &auth);

    // ... el resto del setup
}

// Función de callback para ver el estado del token
void tokenStatusCallback(TokenInfo info) {
    if (info.status == token_status_ready) {
        Serial.println("Token de Firebase listo. ¡Conectado!");
    } else {
        Serial.println("------------------------------------");
        Serial.println("Error de token de Firebase:");
        Serial.println(info.error.message.c_str());
        Serial.println("------------------------------------");
    }
}
```

## 5. Operaciones con Firestore (Lectura y Escritura)

La librería de Mobizt tiene una sintaxis específica para interactuar con Firestore.

**Para escribir/actualizar datos (`patchDocument`):**
Esta es la operación más común. Permite crear o actualizar un documento.

1.  **Define el `documentPath`**: `String documentPath = "users/" + String(USER_UID) + "/sensorData/latest";`
2.  **Crea el payload JSON**: El formato es un string que representa la estructura de campos de Firestore.

    ```cpp
    String content = "{\"fields\":{"
                     "\"temperature\":{\"doubleValue\":" + String(temp, 1) + "},"
                     "\"ledStatus\":{\"integerValue\":" + String(status) + "},"
                     "\"timestamp\":{\"timestampValue\":\"" + getTimestamp() + "\"}"
                     "}}";
    ```
    -   Usa `doubleValue` para decimales, `integerValue` para enteros, `stringValue` para texto y `timestampValue` para fechas.
    -   La función `getTimestamp()` debe devolver un string en formato ISO 8601 (`YYYY-MM-DDTHH:MM:SSZ`).

3.  **Ejecuta la llamada**:

    ```cpp
    if (Firebase.Firestore.patchDocument(&fbdo, FIREBASE_PROJECT_ID, "", documentPath.c_str(), content.c_str(), "" )) {
        // Éxito (la llamada se envió)
    } else {
        // Error en la llamada
        Serial.println(fbdo.errorReason().c_str());
    }
    ```

**Para leer datos (`getDocument`):**
Útil para obtener umbrales o configuraciones desde la app.

1.  **Define el `documentPath`**.
2.  **Ejecuta la llamada**: `Firebase.Firestore.getDocument(&fbdo, FIREBASE_PROJECT_ID, "", docPath.c_str())`.
3.  **Procesa el payload**: El resultado viene en `fbdo.payload()`. Es un JSON grande. La forma más eficiente de parsearlo sin gastar mucha memoria es usando `FirebaseJson` y `FirebaseJsonData`.

    ```cpp
    if (fbdo.httpCode() == 200) {
        FirebaseJson json;
        // Ojo a la función "getJsonString", es un helper para extraer el objeto "fields"
        json.setJsonData(getJsonString(fbdo.payload(), "fields")); 
        FirebaseJsonData result;

        if (json.get(result, "soundThresholdLow/doubleValue") || json.get(result, "soundThresholdLow/integerValue")) {
            soundThresholdLow = result.doubleValue;
        }
    }
    ```

## Resumen del Flujo Lógico en `setup()` y `loop()`

-   **`setup()`**:
    1.  Iniciar `Serial`.
    2.  Conectar a WiFi (usando la lógica multi-red si es necesario).
    3.  **Sincronizar la hora (NTP)** y esperar a que sea válida.
    4.  Configurar `auth` y `config` de Firebase.
    5.  Llamar a `Firebase.begin()`.

-   **`loop()`**:
    1.  Usar `millis()` para evitar `delay()` y no bloquear el microcontrolador.
    2.  **Leer sensores** en cada ciclo.
    3.  **Procesar la lógica** (conteo de eventos, estado de LEDs, etc.).
    4.  Cada X segundos (ej. cada 1-2 segundos), **enviar los datos a Firestore** usando `patchDocument`.
    5.  Cada Y segundos (ej. cada 60 segundos), **leer la configuración de Firestore** usando `getDocument` para actualizar umbrales.

Siguiendo estos pasos, la conexión será estable y la comunicación fluida. ¡Mucha suerte en tu otro proyecto!
