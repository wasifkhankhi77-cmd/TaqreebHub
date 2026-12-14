import { handleError, ok, requireUser } from '@/lib/api';
import { getAnalytics } from '@/lib/analytics';

export const runtime = 'nodejs';

/** GET /api/analytics : super-admin sees everything, admin sees own halls only. */
export async function GET() {
  try {
    const auth = await requireUser(['admin', 'super-admin']);
    if ('error' in auth) return auth.error;
    const data = await getAnalytics({ role: auth.user.role as 'admin' | 'super-admin', userId: auth.user.id });
    return ok(data);
  } catch (e) {
    return handleError(e);
  }
}
