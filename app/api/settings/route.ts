import { connectDB } from '@/lib/db';
import Setting from '@/models/Setting';
import { settingsSchema } from '@/lib/validators';
import { handleError, ok, parseBody, requireUser } from '@/lib/api';
import { getSettings } from '@/lib/booking-service';

export const runtime = 'nodejs';

/** GET: public-safe subset (advance %, support contact). */
export async function GET() {
  try {
    await connectDB();
    const s = await getSettings();
    return ok({
      siteName: s.siteName,
      supportEmail: s.supportEmail,
      supportPhone: s.supportPhone,
      advancePercent: s.advancePercent,
      allowRegistrations: s.allowRegistrations,
      autoApprove: s.autoApprove,
    });
  } catch (e) {
    return handleError(e);
  }
}

export async function PUT(req: Request) {
  try {
    const auth = await requireUser(['super-admin']);
    if ('error' in auth) return auth.error;
    const body = await parseBody(req, settingsSchema);
    if ('error' in body) return body.error;
    await connectDB();
    const s = await Setting.findOneAndUpdate({ key: 'platform' }, { $set: body.data }, { new: true, upsert: true }).lean();
    return ok(s);
  } catch (e) {
    return handleError(e);
  }
}
