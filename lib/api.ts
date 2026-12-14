import 'server-only';
import { NextResponse } from 'next/server';
import { ZodError, type ZodType, type ZodTypeDef } from 'zod';
import { getSessionUser, type SessionUser } from '@/lib/auth';
import { connectDB } from '@/lib/db';
import User from '@/models/User';

export function ok<T>(data: T, init?: number | ResponseInit) {
  return NextResponse.json({ success: true, data }, typeof init === 'number' ? { status: init } : init);
}

export function fail(message: string, status = 400, extra?: Record<string, unknown>) {
  return NextResponse.json({ success: false, error: message, ...extra }, { status });
}

export function zodMessage(err: ZodError): string {
  return err.issues[0]?.message ?? 'Invalid input';
}

export async function parseBody<T>(req: Request, schema: ZodType<T, ZodTypeDef, unknown>): Promise<{ data: T } | { error: NextResponse }> {
  let json: unknown;
  try {
    json = await req.json();
  } catch {
    return { error: fail('Invalid JSON body', 400) };
  }
  const parsed = schema.safeParse(json);
  if (!parsed.success) return { error: fail(zodMessage(parsed.error), 422, { issues: parsed.error.flatten().fieldErrors }) };
  return { data: parsed.data };
}

type Role = SessionUser['role'];

/** Require a signed-in user (optionally with one of the roles). Also blocks banned accounts. */
export async function requireUser(roles?: Role[]): Promise<{ user: SessionUser } | { error: NextResponse }> {
  const user = await getSessionUser();
  if (!user) return { error: fail('Please log in to continue', 401) };
  if (roles && !roles.includes(user.role)) return { error: fail('You do not have permission to do this', 403) };
  await connectDB();
  const exists = await User.exists({ _id: user.id, isBanned: { $ne: true } });
  if (!exists) return { error: fail('Your account is not active', 403) };
  return { user };
}

export function handleError(err: unknown) {
  console.error('[api]', err);
  if (err instanceof ZodError) return fail(zodMessage(err), 422);
  const msg = err instanceof Error ? err.message : 'Something went wrong';
  if (/MONGODB_URI/.test(msg)) return fail(msg, 500);
  return fail('Something went wrong. Please try again.', 500);
}

export function isObjectId(v: string | null | undefined): v is string {
  return !!v && /^[a-f\d]{24}$/i.test(v);
}
