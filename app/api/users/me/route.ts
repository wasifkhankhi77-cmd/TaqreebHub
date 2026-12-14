import bcrypt from 'bcryptjs';
import { z } from 'zod';
import { connectDB } from '@/lib/db';
import User from '@/models/User';
import { changePasswordSchema, profileSchema } from '@/lib/validators';
import { fail, handleError, ok, parseBody, requireUser } from '@/lib/api';

export const runtime = 'nodejs';

export async function GET() {
  try {
    const auth = await requireUser();
    if ('error' in auth) return auth.error;
    await connectDB();
    const user = await User.findById(auth.user.id).lean();
    if (!user) return fail('User not found', 404);
    return ok(user);
  } catch (e) {
    return handleError(e);
  }
}

const bodySchema = z.union([
  z.object({ kind: z.literal('profile'), values: profileSchema }),
  z.object({ kind: z.literal('password'), values: changePasswordSchema }),
]);

/** PATCH: edit own profile or change own password. */
export async function PATCH(req: Request) {
  try {
    const auth = await requireUser();
    if ('error' in auth) return auth.error;
    const body = await parseBody(req, bodySchema);
    if ('error' in body) return body.error;
    await connectDB();
    const user = await User.findById(auth.user.id).select('+password');
    if (!user) return fail('User not found', 404);

    if (body.data.kind === 'profile') {
      const v = body.data.values;
      user.name = v.name;
      user.phone = v.phone ?? '';
      user.city = v.city ?? '';
      user.avatar = v.avatar ?? '';
      await user.save();
      return ok({ name: user.name, phone: user.phone, city: user.city, avatar: user.avatar });
    }
    const v = body.data.values;
    if (!(await bcrypt.compare(v.currentPassword, user.password))) return fail('Current password is incorrect', 400);
    user.password = await bcrypt.hash(v.newPassword, 12);
    await user.save();
    return ok({ message: 'Password changed' });
  } catch (e) {
    return handleError(e);
  }
}
