import { NextResponse } from 'next/server';
import { getSessionUser } from '@/lib/auth';
import { getWeeklyHistory } from '@/lib/db';

export async function GET() {
  const user = await getSessionUser();
  if (!user) {
    return NextResponse.json({ error: 'No autenticado.' }, { status: 401 });
  }
  return NextResponse.json({ data: getWeeklyHistory(user.uid) });
}
