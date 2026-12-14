import { z } from 'zod';
import { connectDB } from '@/lib/db';
import Invoice from '@/models/Invoice';
import Hall from '@/models/Hall';
import { fail, handleError, isObjectId, ok, parseBody, requireUser } from '@/lib/api';

export const runtime = 'nodejs';

const schema = z.object({ status: z.enum(['paid', 'unpaid']) });

/** PATCH: admin / super-admin marks an invoice paid or unpaid. */
export async function PATCH(req: Request, { params }: { params: { id: string } }) {
  try {
    const auth = await requireUser(['admin', 'super-admin']);
    if ('error' in auth) return auth.error;
    if (!isObjectId(params.id)) return fail('Invalid id', 422);
    const body = await parseBody(req, schema);
    if ('error' in body) return body.error;
    await connectDB();
    const invoice = await Invoice.findById(params.id);
    if (!invoice) return fail('Invoice not found', 404);
    if (auth.user.role === 'admin') {
      const hall = await Hall.findById(invoice.hallId).lean();
      if (!hall || String(hall.ownerId) !== auth.user.id) return fail('Not allowed', 403);
    }
    invoice.status = body.data.status;
    await invoice.save();
    return ok(invoice.toObject());
  } catch (e) {
    return handleError(e);
  }
}
