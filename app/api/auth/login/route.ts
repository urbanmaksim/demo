import { NextResponse } from 'next/server';
import { signIn, verifyCredentials } from '@/lib/auth';

export async function POST(request: Request) {
  const data = await request.formData();
  const email = String(data.get('email') ?? '');
  const password = String(data.get('password') ?? '');

  const user = await verifyCredentials(email, password);
  if (!user) {
    return NextResponse.redirect(new URL('/login', request.url), 303);
  }

  await signIn(user);
  return NextResponse.redirect(new URL('/dashboard', request.url), 303);
}
