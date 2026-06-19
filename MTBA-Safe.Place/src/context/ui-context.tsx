'use client';

import React, { createContext, useContext, useState, useEffect } from 'react';

type Theme = 'light' | 'dark';
type Language = 'es' | 'en';

interface UIContextProps {
  theme: Theme;
  toggleTheme: () => void;
  language: Language;
  setLanguage: (lang: Language) => void;
  isSidebarCollapsed: boolean;
  setSidebarCollapsed: (collapsed: boolean) => void;
  t: (key: string) => any;
}

const UIContext = createContext<UIContextProps | undefined>(undefined);

const translations = {
  es: {
    dashboard: "Panel de Control",
    config: "Configuración",
    sync: "Sincronizar",
    simulator: "Simulador",
    navigation: "Navegación",
    signOut: "Cerrar Sesión",
    goodMorning: "¡Buenos Días!",
    environmentStatus: "Aquí está el estado del entorno de hoy.",
    loadingData: "Cargando Datos...",
    temperature: "Temperatura",
    humidity: "Humedad Relativa",
    lightLevel: "Nivel de Luz",
    maxSound: "Sonido Máx.",
    dayEvents: "Eventos del Día",
    alerts: "alertas",
    stable: "Estable",
    comfortable: "Confortable",
    raw: "bruto",
    systemStatus: "Estado del Sistema",
    returningRealtime: "Volviendo a tiempo real en",
    calm: "Calma",
    calmDesc: "El ambiente está estable.",
    warning: "Elevado",
    warningDesc: "Se detectaron estímulos moderados.",
    stressful: "Estrés Alto",
    stressDesc: "Se detectaron estímulos altos.",
    presetsTitle: "Plantillas de Ubicación (Presets)",
    presetsDesc: "Haz clic en una de nuestras plantillas promedio para ajustar automáticamente todos los límites de los sensores según tu entorno físico.",
    presetActive: "Activo",
    saveConfig: "Guardar Configuración",
    saving: "Guardando...",
    resetDefaults: "Restaurar Estándar",
    configSaved: "Configuración Guardada",
    configSavedDesc: "Tus nuevos umbrales se han guardado en Firebase con éxito.",
    loadingConfig: "Cargando configuración...",
    // charts
    chartTitle: "Progreso Semanal & Tendencias",
    chartDesc: "Niveles promedio de estrés detectados durante los últimos 7 días.",
    soundScoreName: "Sonido (Ruido)",
    lightScoreName: "Luz (Estrés Visual)",
    distTitle: "Distribución de Eventos",
    noData: "No hay datos suficientes hoy",
    // simulator page
    simConsole: "Consola del Simulador IoT",
    simConsoleDesc: "Ajusta los sensores interactivos y envía telemetría de prueba para observar la reacción inmediata del Dashboard y las alertas.",
    manualAdjustment: "Ajuste Manual de Sensores",
    autoGenerate: "Autogenerar",
    manualAdjDesc: "Usa los controles deslizantes para fijar valores precisos de telemetría.",
    noiseLevel: "Nivel de Ruido (ADC)",
    lightLevelRaw: "Nivel de Luz (LDR)",
    ledLogic: "Lógica de Estado LED",
    ledLogicDesc: "Configura el comportamiento del semáforo visual.",
    calmGreen: "Calmado (Verde)",
    warningYellow: "Advertencia",
    stressRed: "Estresante (Rojo)",
    sendFirebase: "Enviar a Firebase",
    sendingTelemetry: "Enviando telemetría...",
    quickScenarios: "Escenarios Rápidos",
    quickScenariosDesc: "Carga instantáneamente combinaciones predefinidas.",
    appliedPreset: "Preset Aplicado",
    slidersAdjusted: "Los controles deslizantes han sido ajustados.",
    valuesGenerated: "Valores Generados",
    valuesGeneratedDesc: "Se han configurado valores aleatorios. Haz clic en 'Enviar a Firebase' para publicarlos.",
    simulationSent: "¡Simulación Enviada!",
    sendSuccess: "Enviado con éxito",
    authError: "No se encontró una sesión de usuario válida.",
    // config thresholds
    soundSettings: "Configuración de Sonido",
    soundSettingsDesc: "Ajusta los límites de volumen ambiental y sensibilidad.",
    soundLowThreshold: "Umbral de Alerta Temprana (Naranja)",
    soundMediumThreshold: "Umbral de Alerta Crítica (Roja)",
    lightSettings: "Configuración de Iluminación",
    lightSettingsDesc: "Controla la intensidad de luz permitida antes de alarmas.",
    lightLowThreshold: "Umbral de Alerta Temprana (Naranja)",
    lightMediumThreshold: "Umbral de Alerta Crítica (Roja)",
    tempSettings: "Configuración de Temperatura",
    tempSettingsDesc: "Establece los límites térmicos recomendados.",
    tempComfortThreshold: "Temperatura Ideal (Luz Verde)",
    tempOrangeThreshold: "Temperatura de Alerta (Luz Naranja)",
    eventSettings: "Configuración de Eventos y Bloqueos",
    eventSettingsDesc: "Define cuántos eventos disparan la restricción temporal.",
    orangeCount: "Eventos Naranja Requeridos",
    redCount: "Eventos Rojos Requeridos",
    timeWindow: "Ventana de Tiempo",
    blockDuration: "Duración del Bloqueo (Naranja)",
    redBlockDuration: "Duración del Bloqueo (Rojo)",
    lightOrangeCount: "Eventos Naranja Requeridos (Luz)",
    lightRedCount: "Eventos Rojos Requeridos (Luz)",
    lightTimeWindow: "Ventana de Tiempo (Luz)",
    lightBlockDuration: "Duración del Bloqueo (Naranja - Luz)",
    lightRedBlockDuration: "Duración del Bloqueo (Rojo - Luz)",
    presets: {
      shopping: {
        name: "Centro Comercial",
        desc: "Ideal para espacios concurridos. Umbrales altos para evitar falsas alertas por ruido o luces ordinarias."
      },
      biblioteca: {
        name: "Biblioteca",
        desc: "Máxima sensibilidad. Registra voces suaves o cambios sutiles de luz para conservar el silencio absoluto."
      },
      oficina: {
        name: "Oficina / Aula",
        desc: "Equilibrio estándar para espacios de trabajo y estudio. Adaptado para conversaciones moderadas."
      },
      bebe: {
        name: "Habitación de Bebé",
        desc: "Monitoreo ultra-sensible para bebés. Umbrales bajos ante ruidos (llantos) y luces molestas."
      }
    },
    // New translations
    welcomeBack: "Bienvenido de Nuevo",
    loginSubtitle: "Inicia sesión en tu cuenta de MTBA SAFE PLACE",
    noAccount: "¿No tienes una cuenta?",
    register: "Regístrate",
    createAccount: "Crear una Cuenta",
    signupSubtitle: "Comienza a usar MTBA SAFE PLACE hoy",
    hasAccount: "¿Ya tienes una cuenta?",
    email: "Correo Electrónico",
    password: "Contraseña",
    confirmPassword: "Confirmar Contraseña",
    emailPlaceholder: "nombre@ejemplo.com",
    invalidEmail: "Por favor, introduce un correo electrónico válido.",
    passwordRequired: "La contraseña es obligatoria.",
    passwordMinLength: "La contraseña debe tener al menos 6 caracteres.",
    passwordsDontMatch: "Las contraseñas no coinciden",
    openMenu: "Abrir menú",
    navMenu: "Menú de Navegación",
    lightMode: "Modo Claro",
    darkMode: "Modo Oscuro",
    switchToEnglish: "Switch to English",
    switchToSpanish: "Cambiar a Español",
    alertOrangeSound: "Alertas Naranja (Sonido)",
    alertRedSound: "Alertas Rojas (Sonido)",
    alertOrangeLight: "Alertas Naranja (Luz)",
    alertRedLight: "Alertas Rojas (Luz)",
    calmState: "Calmado",
    warningState: "Semicalmado",
    stressfulState: "Estresante",
    configThresholds: "Configuración de Umbrales",
    configThresholdsDesc: "Ajusta los umbrales de los sensores y la lógica de eventos para cambiar la sensibilidad de la detección de estrés.",
    restoringDefaults: "Restaurar Estándar",
    restoreSuccessTitle: "Valores por Defecto",
    restoreSuccessDesc: "Se han restaurado los límites estándar del sistema.",
    configSaveErrorTitle: "Error al Guardar",
    configSaveErrorDesc: "No se pudo guardar la configuración en Firebase.",
    configUserErrorDesc: "No se puede guardar la configuración. Referencia de usuario no encontrada.",
    soundLowLabel: "Umbral Medio (Advertencia Naranja)",
    soundMediumLabel: "Umbral Alto (Alerta Roja)",
    lightLowLabel: "Umbral Medio (Advertencia Naranja)",
    lightMediumLabel: "Umbral Alto (Alerta Roja)",
    tempGreenLabel: "Límite de Confort Verde/Naranja (°C)",
    tempGreenDesc: "Bajo este límite se considera Óptimo",
    tempOrangeLabel: "Límite de Alerta Naranja/Rojo (°C)",
    tempOrangeDesc: "Sobre este límite se considera Estrés por Calor",
    soundEventsLabel: "Eventos Sonido",
    lightEventsLabel: "Eventos Luz",
    orangeTriggers: "Disparos Naranja",
    redTriggers: "Disparos Rojos",
    orangeBlockDurationLabel: "Bloqueo Naranja (ms)",
    samplingWindowLabel: "Ventana de Muestreo (ms)",
    samplingWindowDesc: "Rango temporal máximo en el que deben acumularse los eventos para gatillar alertas.",
    soundQuiet: "Silencio / Biblioteca 🤫",
    soundNormal: "Conversación normal / Oficina 🗣️",
    soundLoud: "Ambiente Bullicioso 🧑‍🤝‍🧑",
    soundNoisy: "Ruido Molesto / Gritos 🚨",
    lightBright: "Luz solar directa / Focos ☀️",
    lightNormal: "Ambiente bien iluminado / Oficina 💡",
    lightDim: "Luz tenue / Atardecer ⛅",
    lightDark: "Oscuridad / Noche 🌙",
    syncTitle: "Vinculación de Dispositivo",
    syncSubtitle: "Sincroniza tus sensores de hardware con la nube para monitorear tu entorno en tiempo real.",
    connCredentials: "Credenciales de Conexión",
    connCredentialsDesc: "Este identificador permite que tu dispositivo físico envíe mediciones seguras a tu panel de control.",
    ownerUid: "UID del Propietario (User ID)",
    copied: "Copiado",
    copy: "Copiar",
    copySuccessTitle: "¡UID de Dispositivo Copiado!",
    copySuccessDesc: "El ID único ha sido guardado en el portapapeles. Úsalo en el código de tu hardware.",
    howToUseTitle: "¿Cómo utilizar este código?",
    howToUseDesc: "Copia esta clave única y colócala en la configuración de la variable USER_UID de tu firmware de ESP32 o Arduino para enrutar los datos a tu cuenta.",
    guideTitle: "Guía Rápida de Configuración (Firmware)",
    guideStep1Title: "Configura el Wi-Fi",
    guideStep1Desc: "Tu microcontrolador debe tener conexión a internet estable.",
    guideStep2Title: "Apunta a la base de datos de Firebase",
    guideStep2Desc: "Escribe los datos serializados en formato JSON bajo la siguiente ruta:",
    guideStep3Title: "Estructura del JSON",
    guideStep3Desc: "El payload JSON que envíe tu dispositivo debe contener los siguientes campos:",
    syncStatusTitle: "Estado de Sincronización",
    syncStatusDesc: "Monitorea si hay conexión con el hardware.",
    syncStatusReady: "Listo para recibir",
    syncStatusReadyDesc: "La plataforma está activa esperando el tráfico de datos desde tu dispositivo.",
    loadingSync: "Cargando vinculación...",
    simTitle: "Consola del Simulador IoT",
    simSubtitle: "Ajusta los sensores interactivos y envía telemetría de prueba para observar la reacción inmediata del Dashboard y las alertas.",
    manualSensorAdjust: "Ajuste Manual de Sensores",
    autoGenerate: "Autogenerar",
    manualSensorDesc: "Usa los controles deslizantes para fijar valores precisos de telemetría.",
    tempLabel: "Temperatura",
    tempCold: "Frío",
    tempTemperate: "Templado",
    tempWarm: "Cálido",
    humLabel: "Humedad Relativa",
    humDry: "Seco",
    humOptimal: "Óptimo",
    humSaturated: "Saturado",
    noiseLabel: "Nivel de Ruido (ADC)",
    noiseSilence: "Silencio Absoluto",
    noiseConversation: "Conversación",
    noiseAlarms: "Alarma ensordecedora",
    lightLabel: "Nivel de Luz (LDR)",
    lightDarkness: "Oscuridad Total",
    lightNormal: "Iluminación Normal",
    lightBright: "Luz Directa Brillante",
    ledLogic: "Lógica de Estado LED",
    ledLogicDesc: "Configura el comportamiento del semáforo visual.",
    calmGreen: "Calmado (Verde)",
    warningYellow: "Advertencia",
    stressRed: "Estresante (Rojo)",
    sendFirebase: "Enviar a Firebase",
    sendingTelemetry: "Enviando telemetría...",
    quickScenarios: "Escenarios Rápidos",
    quickScenariosDesc: "Carga instantáneamente combinaciones predefinidas.",
    simLoading: "Cargando simulador...",
    presetFieldDay: "Día de Campo (Calma)",
    presetFieldDayDesc: "Ambiente templado, silencioso e iluminado.",
    presetBedroom: "Habitación (Sueño)",
    presetBedroomDesc: "Fresco, oscuro y en completo silencio.",
    presetOfficeNoise: "Oficina (Estrés de Ruido)",
    presetOfficeNoiseDesc: "Cálido, muy ruidoso y con luces brillantes.",
    presetStorm: "Tormenta / Emergencia",
    presetStormDesc: "Frío, húmedo, truenos ensordecedores y oscuridad.",
    valuesGeneratedTitle: "Valores Generados",
    valuesGeneratedDesc: "Se han configurado valores aleatorios en los paneles táctiles. Haz clic en 'Enviar a Firebase' para publicarlos.",
    presetAppliedTitle: "Preset Aplicado",
    presetAppliedDesc: "Los controles deslizantes han sido ajustados.",
    simSentTitle: "¡Simulación Enviada!",
    simSentDesc: "Enviado con éxito",
    simErrorTitle: "Error de Envío",
    simErrorDesc: "No se pudo actualizar Firebase.",
    simAuthErrorDesc: "No se encontró una sesión de usuario válida."
  },
  en: {
    dashboard: "Dashboard",
    config: "Settings",
    sync: "Sync Device",
    simulator: "Simulator",
    navigation: "Navigation",
    signOut: "Sign Out",
    goodMorning: "Good Morning!",
    environmentStatus: "Here is today's environmental status.",
    loadingData: "Loading Data...",
    temperature: "Temperature",
    humidity: "Relative Humidity",
    lightLevel: "Light Level",
    maxSound: "Max Sound",
    dayEvents: "Events of the Day",
    alerts: "alerts",
    stable: "Stable",
    comfortable: "Comfortable",
    raw: "raw",
    systemStatus: "System Status",
    returningRealtime: "Returning to real time in",
    calm: "Calm",
    calmDesc: "The environment is stable.",
    warning: "Elevated",
    warningDesc: "Moderate stimuli detected.",
    stressful: "High Stress",
    stressDesc: "High stimuli detected.",
    presetsTitle: "Location Presets",
    presetsDesc: "Click one of our average templates to automatically adjust all sensor limits based on your physical environment.",
    presetActive: "Active",
    saveConfig: "Save Settings",
    saving: "Saving...",
    resetDefaults: "Restore Defaults",
    configSaved: "Settings Saved",
    configSavedDesc: "Your new thresholds have been successfully saved to Firebase.",
    loadingConfig: "Loading settings...",
    // charts
    chartTitle: "Weekly Progress & Trends",
    chartDesc: "Average stress levels detected during the last 7 days.",
    soundScoreName: "Sound (Noise)",
    lightScoreName: "Light (Visual Stress)",
    distTitle: "Event Distribution",
    noData: "Not enough data today",
    // simulator page
    simConsole: "IoT Simulator Console",
    simConsoleDesc: "Adjust the interactive sensors and send test telemetry to observe immediate reactions in the Dashboard and alerts.",
    manualAdjustment: "Manual Sensor Adjustment",
    autoGenerate: "Auto-Generate",
    manualAdjDesc: "Use the sliders to set precise telemetry values.",
    noiseLevel: "Noise Level (ADC)",
    lightLevelRaw: "Light Level (LDR)",
    ledLogic: "LED Status Logic",
    ledLogicDesc: "Configure the behavior of the visual traffic light.",
    calmGreen: "Calm (Green)",
    warningYellow: "Warning",
    stressRed: "Stressful (Red)",
    sendFirebase: "Send to Firebase",
    sendingTelemetry: "Sending telemetry...",
    quickScenarios: "Quick Scenarios",
    quickScenariosDesc: "Instantly load predefined sensor combinations.",
    appliedPreset: "Preset Applied",
    slidersAdjusted: "The sliders have been successfully adjusted.",
    valuesGenerated: "Values Generated",
    valuesGeneratedDesc: "Random sensor values configured. Click 'Send to Firebase' to publish.",
    simulationSent: "Simulation Sent!",
    sendSuccess: "Successfully sent",
    authError: "Valid user session not found.",
    // config thresholds
    soundSettings: "Sound Settings",
    soundSettingsDesc: "Adjust ambient volume limits and sensitivity.",
    soundLowThreshold: "Early Warning Threshold (Orange)",
    soundMediumThreshold: "Critical Alert Threshold (Red)",
    lightSettings: "Lighting Settings",
    lightSettingsDesc: "Control allowable light intensity before alarms trigger.",
    lightLowThreshold: "Early Warning Threshold (Orange)",
    lightMediumThreshold: "Critical Alert Threshold (Red)",
    tempSettings: "Temperature Settings",
    tempSettingsDesc: "Establish recommended thermal limits.",
    tempComfortThreshold: "Ideal Temperature (Green Light)",
    tempOrangeThreshold: "Warning Temperature (Orange Light)",
    eventSettings: "Events & Block Configuration",
    eventSettingsDesc: "Define how many events trigger the temporary restriction.",
    orangeCount: "Required Orange Events",
    redCount: "Required Red Events",
    timeWindow: "Time Window",
    blockDuration: "Block Duration (Orange)",
    redBlockDuration: "Block Duration (Red)",
    lightOrangeCount: "Required Orange Events (Light)",
    lightRedCount: "Required Red Events (Light)",
    lightTimeWindow: "Time Window (Light)",
    lightBlockDuration: "Block Duration (Orange - Light)",
    lightRedBlockDuration: "Block Duration (Red - Light)",
    presets: {
      shopping: {
        name: "Shopping Mall",
        desc: "Ideal for busy spaces. High thresholds to prevent false alarms from ordinary noise or bright lights."
      },
      biblioteca: {
        name: "Library",
        desc: "Maximum sensitivity. Registers soft voices or subtle light changes to maintain absolute silence."
      },
      oficina: {
        name: "Office / Classroom",
        desc: "Standard balance for work and study areas. Tailored for moderate ambient conversations."
      },
      bebe: {
        name: "Baby Room",
        desc: "Ultra-sensitive baby monitoring. Low thresholds for sudden sounds (cries) and disruptive light."
      }
    },
    // New translations
    welcomeBack: "Welcome Back",
    loginSubtitle: "Log in to your MTBA SAFE PLACE account",
    noAccount: "Don't have an account?",
    register: "Register",
    createAccount: "Create an Account",
    signupSubtitle: "Start using MTBA SAFE PLACE today",
    hasAccount: "Already have an account?",
    email: "Email Address",
    password: "Password",
    confirmPassword: "Confirm Password",
    emailPlaceholder: "name@example.com",
    invalidEmail: "Please enter a valid email address.",
    passwordRequired: "Password is required.",
    passwordMinLength: "Password must be at least 6 characters.",
    passwordsDontMatch: "Passwords do not match",
    openMenu: "Open menu",
    navMenu: "Navigation Menu",
    lightMode: "Light Mode",
    darkMode: "Dark Mode",
    switchToEnglish: "Switch to English",
    switchToSpanish: "Cambiar a Español",
    alertOrangeSound: "Orange Alerts (Sound)",
    alertRedSound: "Red Alerts (Sound)",
    alertOrangeLight: "Orange Alerts (Light)",
    alertRedLight: "Red Alerts (Light)",
    calmState: "Calm",
    warningState: "Semi-calm",
    stressfulState: "Stressful",
    configThresholds: "Threshold Configuration",
    configThresholdsDesc: "Adjust sensor thresholds and event logic to change stress detection sensitivity.",
    restoringDefaults: "Restore Defaults",
    restoreSuccessTitle: "Default Values",
    restoreSuccessDesc: "Standard system limits have been restored.",
    configSaveErrorTitle: "Save Error",
    configSaveErrorDesc: "Could not save settings to Firebase.",
    configUserErrorDesc: "Cannot save settings. User reference not found.",
    soundLowLabel: "Medium Threshold (Orange Warning)",
    soundMediumLabel: "High Threshold (Red Alert)",
    lightLowLabel: "Medium Threshold (Orange Warning)",
    lightMediumLabel: "High Threshold (Red Alert)",
    tempGreenLabel: "Green/Orange Comfort Limit (°C)",
    tempGreenDesc: "Below this limit is considered Optimal",
    tempOrangeLabel: "Orange/Red Alert Limit (°C)",
    tempOrangeDesc: "Above this limit is considered Heat Stress",
    soundEventsLabel: "Sound Events",
    lightEventsLabel: "Light Events",
    orangeTriggers: "Orange Triggers",
    redTriggers: "Red Triggers",
    orangeBlockDurationLabel: "Orange Block (ms)",
    samplingWindowLabel: "Sampling Window (ms)",
    samplingWindowDesc: "Maximum time range in which events must accumulate to trigger alerts.",
    soundQuiet: "Silence / Library 🤫",
    soundNormal: "Normal conversation / Office 🗣️",
    soundLoud: "Bustling environment 🧑‍🤝‍🧑",
    soundNoisy: "Annoying Noise / Screaming 🚨",
    lightBright: "Direct sunlight / Spotlights ☀️",
    lightNormal: "Well-lit environment / Office 💡",
    lightDim: "Dim light / Sunset ⛅",
    lightDark: "Darkness / Night 🌙",
    syncTitle: "Device Sync",
    syncSubtitle: "Sync your hardware sensors with the cloud to monitor your environment in real time.",
    connCredentials: "Connection Credentials",
    connCredentialsDesc: "This identifier allows your physical device to send secure measurements to your control panel.",
    ownerUid: "Owner UID (User ID)",
    copied: "Copied",
    copy: "Copy",
    copySuccessTitle: "Device UID Copied!",
    copySuccessDesc: "The unique ID has been saved to the clipboard. Use it in your hardware code.",
    howToUseTitle: "How to use this code?",
    howToUseDesc: "Copy this unique key and place it in the USER_UID variable configuration of your ESP32 or Arduino firmware to route data to your account.",
    guideTitle: "Quick Configuration Guide (Firmware)",
    guideStep1Title: "Configure Wi-Fi",
    guideStep1Desc: "Your microcontroller must have a stable internet connection.",
    guideStep2Title: "Point to the Firebase database",
    guideStep2Desc: "Write the serialized JSON data under the following path:",
    guideStep3Title: "JSON Structure",
    guideStep3Desc: "The JSON payload sent by your device must contain the following fields:",
    syncStatusTitle: "Sync Status",
    syncStatusDesc: "Monitor if there is a connection with the hardware.",
    syncStatusReady: "Ready to receive",
    syncStatusReadyDesc: "The platform is active waiting for data traffic from your device.",
    loadingSync: "Loading sync...",
    simTitle: "IoT Simulator Console",
    simSubtitle: "Adjust the interactive sensors and send test telemetry to observe immediate reactions in the Dashboard and alerts.",
    manualSensorAdjust: "Manual Sensor Adjustment",
    autoGenerate: "Auto-Generate",
    manualSensorDesc: "Use the sliders to set precise telemetry values.",
    tempLabel: "Temperature",
    tempCold: "Cold",
    tempTemperate: "Temperate",
    tempWarm: "Warm",
    humLabel: "Relative Humidity",
    humDry: "Dry",
    humOptimal: "Optimal",
    humSaturated: "Saturated",
    noiseLabel: "Noise Level (ADC)",
    noiseSilence: "Absolute Silence",
    noiseConversation: "Conversation",
    noiseAlarms: "Deafening alarm",
    lightLabel: "Light Level (LDR)",
    lightDarkness: "Total Darkness",
    lightNormal: "Normal Lighting",
    lightBright: "Bright Direct Light",
    ledLogic: "LED Status Logic",
    ledLogicDesc: "Configure the behavior of the visual traffic light.",
    calmGreen: "Calm (Green)",
    warningYellow: "Warning",
    stressRed: "Stressful (Red)",
    sendFirebase: "Send to Firebase",
    sendingTelemetry: "Sending telemetry...",
    quickScenarios: "Quick Scenarios",
    quickScenariosDesc: "Instantly load predefined sensor combinations.",
    simLoading: "Loading simulator...",
    presetFieldDay: "Field Day (Calm)",
    presetFieldDayDesc: "Mild, quiet and bright environment.",
    presetBedroom: "Room (Sleep)",
    presetBedroomDesc: "Cool, dark and in complete silence.",
    presetOfficeNoise: "Office (Noise Stress)",
    presetOfficeNoiseDesc: "Warm, very noisy and with bright lights.",
    presetStorm: "Storm / Emergency",
    presetStormDesc: "Cold, humid, deafening thunder and darkness.",
    valuesGeneratedTitle: "Values Generated",
    valuesGeneratedDesc: "Random sensor values configured. Click 'Send to Firebase' to publish.",
    presetAppliedTitle: "Preset Applied",
    presetAppliedDesc: "The sliders have been successfully adjusted.",
    simSentTitle: "Simulation Sent!",
    simSentDesc: "Successfully sent",
    simErrorTitle: "Send Error",
    simErrorDesc: "Could not update Firebase.",
    simAuthErrorDesc: "Valid user session not found."
  }
};;

export const UIProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [theme, setTheme] = useState<Theme>('dark');
  const [language, setLanguage] = useState<Language>('es');
  const [isSidebarCollapsed, setSidebarCollapsed] = useState<boolean>(false);

  // Load configuration from localStorage on mount
  useEffect(() => {
    const savedTheme = localStorage.getItem('theme') as Theme;
    const savedLang = localStorage.getItem('language') as Language;
    const savedSidebar = localStorage.getItem('sidebarCollapsed');

    if (savedTheme) {
      setTheme(savedTheme);
      updateThemeClass(savedTheme);
    } else {
      updateThemeClass('dark');
    }

    if (savedLang) {
      setLanguage(savedLang);
    }

    if (savedSidebar !== null) {
      setSidebarCollapsed(savedSidebar === 'true');
    }
  }, []);

  const updateThemeClass = (t: Theme) => {
    const root = window.document.documentElement;
    if (t === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
  };

  const toggleTheme = () => {
    const nextTheme = theme === 'dark' ? 'light' : 'dark';
    setTheme(nextTheme);
    localStorage.setItem('theme', nextTheme);
    updateThemeClass(nextTheme);
  };

  const handleSetLanguage = (lang: Language) => {
    setLanguage(lang);
    localStorage.setItem('language', lang);
  };

  const handleSetSidebarCollapsed = (collapsed: boolean) => {
    setSidebarCollapsed(collapsed);
    localStorage.setItem('sidebarCollapsed', String(collapsed));
  };

  // Translation helper function
  const t = (key: string): any => {
    const dict = translations[language];
    // Supports nested keys if needed
    if (key.includes('.')) {
      const parts = key.split('.');
      let current: any = dict;
      for (const part of parts) {
        if (current && part in current) {
          current = current[part];
        } else {
          return key;
        }
      }
      return current;
    }
    return dict[key as keyof typeof dict] || key;
  };

  return (
    <UIContext.Provider
      value={{
        theme,
        toggleTheme,
        language,
        setLanguage: handleSetLanguage,
        isSidebarCollapsed,
        setSidebarCollapsed: handleSetSidebarCollapsed,
        t,
      }}
    >
      {children}
    </UIContext.Provider>
  );
};

export const useUI = () => {
  const context = useContext(UIContext);
  if (context === undefined) {
    throw new Error('useUI must be used within a UIProvider');
  }
  return context;
};
