import { NextResponse } from 'next/server';
import { requireDeviceToken } from '@/lib/auth';
import { findUserByDeviceToken, upsertLatestSensor } from '@/lib/db';
import { parseSensorPayload } from '@/lib/validate-sensor';

export async function POST(request: Request) {
  const token = requireDeviceToken(request);
  if (!token) {
    return NextResponse.json({ error: 'Falta X-Device-Token.' }, { status: 401 });
  }
  const user = findUserByDeviceToken(token);
  if (!user) {
    return NextResponse.json({ error: 'Token de dispositivo inválido.' }, { status: 401 });
  }
  const payload = parseSensorPayload(await request.json().catch(() => null));
  if (!payload) {
    return NextResponse.json({ error: 'Datos de sensor inválidos.' }, { status: 400 });
  }
  const saved = upsertLatestSensor(user.id, payload);
  return NextResponse.json({ ok: true, data: saved });
}
