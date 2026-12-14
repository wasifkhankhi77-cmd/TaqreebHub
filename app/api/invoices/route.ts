import { connectDB } from '@/lib/db';
import Invoice from '@/models/Invoice';
import Hall from '@/models/Hall';
import { handleError, ok, requireUser } from '@/lib/api';

export const runtime = 'nodejs';

/** GET: user → own invoices, admin → invoices for own halls, super-admin → all. Includes full booking info for the PDF. */
export async function GET() {
  try {
    const auth = await requireUser();
    if ('error' in auth) return auth.error;
    await connectDB();
    const filter: Record<string, unknown> = {};
    if (auth.user.role === 'user') filter.userId = auth.user.id;
    else if (auth.user.role === 'admin') filter.hallId = { $in: await Hall.find({ ownerId: auth.user.id }).distinct('_id') };
    const invoices = await Invoice.find(filter)
      .sort({ issuedAt: -1 })
      .limit(300)
      .populate('bookingId')
      .populate('userId', 'name email phone city')
      .populate('hallId', 'name address city')
      .lean();
    return ok(invoices);
  } catch (e) {
    return handleError(e);
  }
}
