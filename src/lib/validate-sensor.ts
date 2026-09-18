import { DEFAULT_THRESHOLDS, type SensorData, type ThresholdConfiguration } from './types';

function asNumber(value: unknown, fallback = 0) {
  const n = typeof value === 'number' ? value : Number(value);
  return Number.isFinite(n) ? n : fallback;
}

export function parseSensorPayload(body: unknown): SensorData | null {
  if (!body || typeof body !== 'object') return null;
  const data = body as Record<string, unknown>;
  const temperature = asNumber(data.temperature);
  const humidity = asNumber(data.humidity);
  const soundLevel = asNumber(data.soundLevel);
  const lightLevel = asNumber(data.lightLevel);
  const ledStatusRaw = asNumber(data.ledStatus, 1);
  const ledStatus = (ledStatusRaw === 2 || ledStatusRaw === 3 ? ledStatusRaw : 1) as 1 | 2 | 3;

  if (temperature < -40 || temperature > 85) return null;
  if (humidity < 0 || humidity > 100) return null;
  if (soundLevel < 0 || soundLevel > 8191) return null;
  if (lightLevel < 0 || lightLevel > 8191) return null;

  return {
    temperature,
    humidity,
    soundLevel,
    lightLevel,
    ledStatus,
    orangeSoundEvents: Math.max(0, Math.round(asNumber(data.orangeSoundEvents))),
    redSoundEvents: Math.max(0, Math.round(asNumber(data.redSoundEvents))),
    orangeLightEvents: Math.max(0, Math.round(asNumber(data.orangeLightEvents))),
    redLightEvents: Math.max(0, Math.round(asNumber(data.redLightEvents))),
    blockTimeRemaining: Math.max(0, Math.round(asNumber(data.blockTimeRemaining))),
    timestamp: typeof data.timestamp === 'string' ? data.timestamp : undefined,
  };
}

export function parseThresholds(body: unknown): ThresholdConfiguration | null {
  if (!body || typeof body !== 'object') return null;
  const data = body as Record<string, unknown>;
  const next = { ...DEFAULT_THRESHOLDS };
  for (const key of Object.keys(DEFAULT_THRESHOLDS) as Array<keyof ThresholdConfiguration>) {
    if (data[key] === undefined) continue;
    const n = asNumber(data[key], Number.NaN);
    if (!Number.isFinite(n) || n < 0) return null;
    next[key] = n;
  }
  return next;
}
