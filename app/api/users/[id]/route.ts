import { z } from 'zod';
import bcrypt from 'bcryptjs';
import { connectDB } from '@/lib/db';
import User from '@/models/User';
import Hall from '@/models/Hall';
import Booking from '@/models/Booking';
import { fail, handleError, isObjectId, ok, parseBody, requireUser } from '@/lib/api';

export const runtime = 'nodejs';
type Ctx = { params: { id: string } };

const updateSchema = z.object({
  name: z.string().min(2).max(60).optional(),
  phone: z.string().max(20).optional(),
  city: z.string().max(40).optional(),
  isBanned: z.boolean().optional(),
  password: z
    .string()
    .min(8)
    .regex(/[A-Za-z]/, 'Include at least one letter')
    .regex(/[0-9]/, 'Include at least one number')
    .optional(),
});

/** PATCH: super-admin edits / bans / resets password of admins (and users). Cannot touch other super admins. */
export async function PATCH(req: Request, { params }: Ctx) {
  try {
    const auth = await requireUser(['super-admin']);
    if ('error' in auth) return auth.error;
    if (!isObjectId(params.id)) return fail('Invalid id', 422);
    const body = await parseBody(req, updateSchema);
    if ('error' in body) return body.error;
    await connectDB();
    const target = await User.findById(params.id);
    if (!target) return fail('User not found', 404);
    if (target.role === 'super-admin') return fail('Super admin accounts cannot be modified here', 403);
    const { password, ...rest } = body.data;
    target.set(rest);
    if (password) target.password = await bcrypt.hash(password, 12);
    await target.save();
    return ok({ _id: String(target._id), name: target.name, isBanned: target.isBanned });
  } catch (e) {
    return handleError(e);
  }
}

/** DELETE: remove an admin (only if they own no halls) or a user (only if no active bookings). */
export async function DELETE(_req: Request, { params }: Ctx) {
  try {
    const auth = await requireUser(['super-admin']);
    if ('error' in auth) return auth.error;
    if (!isObjectId(params.id)) return fail('Invalid id', 422);
    await connectDB();
    const target = await User.findById(params.id);
    if (!target) return fail('User not found', 404);
    if (target.role === 'super-admin') return fail('Super admin accounts cannot be deleted', 403);
    if (target.role === 'admin') {
      const halls = await Hall.countDocuments({ ownerId: target._id });
      if (halls > 0) return fail(`This admin owns ${halls} hall(s). Ban the account or reassign/delete the halls first.`, 409);
    } else {
      const active = await Booking.countDocuments({ userId: target._id, status: { $in: ['pending', 'approved'] } });
      if (active > 0) return fail('This user has active bookings', 409);
    }
    await target.deleteOne();
    return ok({ deleted: true });
  } catch (e) {
    return handleError(e);
  }
}
