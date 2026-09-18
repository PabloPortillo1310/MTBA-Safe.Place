import { NextResponse } from 'next/server';
import { getSessionUser } from '@/lib/auth';
import { findUserById, rotateDeviceToken } from '@/lib/db';
import { randomBytes } from 'node:crypto';

export async function GET() {
  const user = await getSessionUser();
  if (!user) {
    return NextResponse.json({ error: 'No autenticado.' }, { status: 401 });
  }
  const full = findUserById(user.uid);
  if (!full) {
    return NextResponse.json({ error: 'Usuario no encontrado.' }, { status: 404 });
  }
  return NextResponse.json({
    userId: full.id,
    email: full.email,
    deviceToken: full.device_token,
  });
}

export async function POST() {
  const user = await getSessionUser();
  if (!user) {
    return NextResponse.json({ error: 'No autenticado.' }, { status: 401 });
  }
  const deviceToken = randomBytes(24).toString('hex');
  rotateDeviceToken(user.uid, deviceToken);
  return NextResponse.json({ userId: user.uid, deviceToken });
}
