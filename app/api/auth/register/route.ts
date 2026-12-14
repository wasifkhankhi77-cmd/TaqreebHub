import bcrypt from 'bcryptjs';
import { connectDB } from '@/lib/db';
import User from '@/models/User';
import { registerSchema } from '@/lib/validators';
import { fail, handleError, ok, parseBody } from '@/lib/api';
import { getSettings } from '@/lib/booking-service';

export const runtime = 'nodejs';

export async function POST(req: Request) {
  try {
    const body = await parseBody(req, registerSchema);
    if ('error' in body) return body.error;
    await connectDB();
    const settings = await getSettings();
    if (!settings.allowRegistrations) return fail('New registrations are currently closed', 403);

    const email = body.data.email.toLowerCase();
    if (await User.exists({ email })) return fail('An account with this email already exists', 409);

    const password = await bcrypt.hash(body.data.password, 12);
    const user = await User.create({
      name: body.data.name,
      email,
      password,
      phone: body.data.phone || '',
      city: body.data.city || '',
      role: 'user', // public sign-up can only ever create customers
    });
    return ok({ id: String(user._id), email: user.email }, 201);
  } catch (e) {
    return handleError(e);
  }
}
