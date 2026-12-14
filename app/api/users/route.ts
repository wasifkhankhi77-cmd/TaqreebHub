import bcrypt from 'bcryptjs';
import { connectDB } from '@/lib/db';
import User from '@/models/User';
import Booking from '@/models/Booking';
import Hall from '@/models/Hall';
import { adminCreateSchema } from '@/lib/validators';
import { fail, handleError, ok, parseBody, requireUser } from '@/lib/api';

export const runtime = 'nodejs';

/**
 * GET /api/users?role=admin|user
 *  - super-admin: any role
 *  - admin: only customers who booked one of their halls ("my customers")
 */
export async function GET(req: Request) {
  try {
    const auth = await requireUser(['admin', 'super-admin']);
    if ('error' in auth) return auth.error;
    await connectDB();
    const role = new URL(req.url).searchParams.get('role');
    const filter: Record<string, unknown> = {};
    if (role && ['admin', 'user', 'super-admin'].includes(role)) filter.role = role;

    if (auth.user.role === 'admin') {
      const hallIds = await Hall.find({ ownerId: auth.user.id }).distinct('_id');
      const userIds = await Booking.distinct('userId', { hallId: { $in: hallIds } });
      filter._id = { $in: userIds };
      filter.role = 'user';
    }
    const users = await User.find(filter).sort({ createdAt: -1 }).limit(500).lean();

    // Hall counts for admins
    const counts = await Hall.aggregate([{ $group: { _id: '$ownerId', halls: { $sum: 1 } } }]);
    const cMap = new Map(counts.map((c) => [String(c._id), c.halls as number]));
    return ok(users.map((u) => ({ ...u, halls: cMap.get(String(u._id)) ?? 0 })));
  } catch (e) {
    return handleError(e);
  }
}

/** POST /api/users : super-admin creates an admin account. */
export async function POST(req: Request) {
  try {
    const auth = await requireUser(['super-admin']);
    if ('error' in auth) return auth.error;
    const body = await parseBody(req, adminCreateSchema);
    if ('error' in body) return body.error;
    await connectDB();
    const email = body.data.email.toLowerCase();
    if (await User.exists({ email })) return fail('An account with this email already exists', 409);
    const user = await User.create({
      name: body.data.name,
      email,
      password: await bcrypt.hash(body.data.password, 12),
      phone: body.data.phone || '',
      city: body.data.city || '',
      role: 'admin',
    });
    return ok({ _id: String(user._id), name: user.name, email: user.email, role: user.role }, 201);
  } catch (e) {
    return handleError(e);
  }
}
