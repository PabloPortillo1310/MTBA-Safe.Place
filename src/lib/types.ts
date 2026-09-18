export type AuthUser = {
  uid: string;
  email: string;
};

export type SensorData = {
  temperature: number;
  humidity: number;
  soundLevel: number;
  lightLevel: number;
  ledStatus: 1 | 2 | 3;
  orangeSoundEvents: number;
  redSoundEvents: number;
  orangeLightEvents: number;
  redLightEvents: number;
  blockTimeRemaining: number;
  timestamp?: string;
};

export type ThresholdConfiguration = {
  soundThresholdLow: number;
  soundThresholdMedium: number;
  lightThresholdLow: number;
  lightThresholdMedium: number;
  temperatureThresholdVerde: number;
  temperatureThresholdNaranja: number;
  orangeSoundEventCount: number;
  redSoundEventCount: number;
  timeBetweenEvents: number;
  orangeBlockDuration: number;
  redBlockDuration: number;
  orangeLightEventCount: number;
  redLightEventCount: number;
  timeBetweenLightEvents: number;
  orangeLightBlockDuration: number;
  redLightBlockDuration: number;
};

export type DailyHistory = {
  date: string;
  dateKey: string;
  soundScore: number;
  lightScore: number;
  count: number;
  totalOrangeSound: number;
  totalRedSound: number;
  totalOrangeLight: number;
  totalRedLight: number;
};

export const DEFAULT_THRESHOLDS: ThresholdConfiguration = {
  soundThresholdLow: 300,
  soundThresholdMedium: 380,
  lightThresholdLow: 3000,
  lightThresholdMedium: 1000,
  temperatureThresholdVerde: 24,
  temperatureThresholdNaranja: 28,
  orangeSoundEventCount: 3,
  redSoundEventCount: 3,
  timeBetweenEvents: 10000,
  orangeBlockDuration: 60000,
  redBlockDuration: 60000,
  orangeLightEventCount: 3,
  redLightEventCount: 3,
  timeBetweenLightEvents: 10000,
  orangeLightBlockDuration: 60000,
  redLightBlockDuration: 60000,
};
