import { NextResponse } from 'next/server';
import { requireDeviceToken } from '@/lib/auth';
import { findUserByDeviceToken, getThresholds } from '@/lib/db';

export async function GET(request: Request) {
  const token = requireDeviceToken(request);
  if (!token) {
    return NextResponse.json({ error: 'Falta X-Device-Token.' }, { status: 401 });
  }
  const user = findUserByDeviceToken(token);
  if (!user) {
    return NextResponse.json({ error: 'Token de dispositivo inválido.' }, { status: 401 });
  }
  return NextResponse.json(getThresholds(user.id));
}
