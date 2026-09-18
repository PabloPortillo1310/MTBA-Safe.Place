import { NextResponse } from 'next/server';
import { randomBytes, randomUUID } from 'node:crypto';
import { createUser, findUserByEmail } from '@/lib/db';
import { createSessionToken, hashPassword, setSessionCookie, toAuthUser } from '@/lib/auth';

export async function POST(request: Request) {
  const body = await request.json().catch(() => null);
  const email = typeof body?.email === 'string' ? body.email.trim().toLowerCase() : '';
  const password = typeof body?.password === 'string' ? body.password : '';

  if (!email || !email.includes('@')) {
    return NextResponse.json({ error: 'Introduce un correo electrónico válido.' }, { status: 400 });
  }
  if (password.length < 6) {
    return NextResponse.json({ error: 'La contraseña debe tener al menos 6 caracteres.' }, { status: 400 });
  }
  if (findUserByEmail(email)) {
    return NextResponse.json({ error: 'Ya existe una cuenta con ese correo.' }, { status: 409 });
  }

  const id = randomUUID();
  const deviceToken = randomBytes(24).toString('hex');
  createUser({
    id,
    email,
    passwordHash: await hashPassword(password),
    deviceToken,
  });

  const user = toAuthUser({
    id,
    email,
    password_hash: '',
    device_token: deviceToken,
    created_at: Date.now(),
  });
  await setSessionCookie(await createSessionToken(user));
  return NextResponse.json({ user });
}
