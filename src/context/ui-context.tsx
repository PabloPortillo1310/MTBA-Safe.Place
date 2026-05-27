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
    resetDefaults: "Restaurar por Defecto",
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
    }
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
    resetDefaults: "Reset to Defaults",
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
    }
  }
};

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
