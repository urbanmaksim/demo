import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';
import { Role, type User } from '@prisma/client';
import { prisma } from './prisma';

const COOKIE_NAME = 'ppd_session';
const JWT_SECRET = process.env.JWT_SECRET || 'dev-secret-change-me';

type SessionPayload = { userId: string; role: Role; name: string };

export async function verifyCredentials(email: string, password: string) {
  const user = await prisma.user.findUnique({ where: { email } });
  if (!user || !user.active) return null;
  const isValid = await bcrypt.compare(password, user.passwordHash);
  return isValid ? user : null;
}

export async function signIn(user: User) {
  const token = jwt.sign(
    { userId: user.id, role: user.role, name: user.name } satisfies SessionPayload,
    JWT_SECRET,
    { expiresIn: '7d' }
  );
  const cookieStore = await cookies();
  cookieStore.set(COOKIE_NAME, token, { httpOnly: true, sameSite: 'lax', path: '/' });
}

export async function signOut() {
  const cookieStore = await cookies();
  cookieStore.delete(COOKIE_NAME);
}

export async function getSession() {
  const cookieStore = await cookies();
  const token = cookieStore.get(COOKIE_NAME)?.value;
  if (!token) return null;
  try {
    return jwt.verify(token, JWT_SECRET) as SessionPayload;
  } catch {
    return null;
  }
}

export async function requireAuth(roles?: Role[]) {
  const session = await getSession();
  if (!session) redirect('/login');
  if (roles && !roles.includes(session.role)) redirect('/dashboard');
  return session;
}
