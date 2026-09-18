import { NextResponse } from 'next/server';
import { getSessionUser } from '@/lib/auth';
import { getThresholds, setThresholds } from '@/lib/db';
import { parseThresholds } from '@/lib/validate-sensor';

export async function GET() {
  const user = await getSessionUser();
  if (!user) {
    return NextResponse.json({ error: 'No autenticado.' }, { status: 401 });
  }
  return NextResponse.json({ data: getThresholds(user.uid) });
}

export async function PUT(request: Request) {
  const user = await getSessionUser();
  if (!user) {
    return NextResponse.json({ error: 'No autenticado.' }, { status: 401 });
  }
  const config = parseThresholds(await request.json().catch(() => null));
  if (!config) {
    return NextResponse.json({ error: 'Configuración inválida.' }, { status: 400 });
  }
  setThresholds(user.uid, config);
  return NextResponse.json({ data: config });
}
