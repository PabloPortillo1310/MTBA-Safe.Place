import { NextResponse } from 'next/server';
import { findUserByEmail } from '@/lib/db';
import { createSessionToken, setSessionCookie, toAuthUser, verifyPassword } from '@/lib/auth';

export async function POST(request: Request) {
  const body = await request.json().catch(() => null);
  const email = typeof body?.email === 'string' ? body.email.trim().toLowerCase() : '';
  const password = typeof body?.password === 'string' ? body.password : '';

  const user = findUserByEmail(email);
  if (!user || !(await verifyPassword(password, user.password_hash))) {
    return NextResponse.json({ error: 'Correo o contraseña incorrectos.' }, { status: 401 });
  }

  await setSessionCookie(await createSessionToken(toAuthUser(user)));
  return NextResponse.json({ user: toAuthUser(user) });
}
