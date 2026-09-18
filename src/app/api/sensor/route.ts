import { NextResponse } from 'next/server';
import { getSessionUser } from '@/lib/auth';
import { upsertLatestSensor } from '@/lib/db';
import { parseSensorPayload } from '@/lib/validate-sensor';

export async function POST(request: Request) {
  const user = await getSessionUser();
  if (!user) {
    return NextResponse.json({ error: 'No autenticado.' }, { status: 401 });
  }
  const payload = parseSensorPayload(await request.json().catch(() => null));
  if (!payload) {
    return NextResponse.json({ error: 'Datos de sensor inválidos.' }, { status: 400 });
  }
  return NextResponse.json({ data: upsertLatestSensor(user.uid, payload) });
}
