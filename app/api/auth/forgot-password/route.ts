import crypto from 'crypto';
import { connectDB } from '@/lib/db';
import User from '@/models/User';
import { forgotPasswordSchema } from '@/lib/validators';
import { handleError, ok, parseBody } from '@/lib/api';
import { sendPasswordReset } from '@/lib/email';

export const runtime = 'nodejs';

export async function POST(req: Request) {
  try {
    const body = await parseBody(req, forgotPasswordSchema);
    if ('error' in body) return body.error;
    await connectDB();
    const user = await User.findOne({ email: body.data.email.toLowerCase() });
    if (user && !user.isBanned) {
      const token = crypto.randomBytes(32).toString('hex');
      user.resetTokenHash = crypto.createHash('sha256').update(token).digest('hex');
      user.resetTokenExpires = new Date(Date.now() + 60 * 60 * 1000);
      await user.save();
      await sendPasswordReset({ to: user.email, name: user.name, token });
    }
    // Same response whether or not the account exists (prevents email enumeration)
    return ok({ message: 'If that email is registered, a reset link has been sent.' });
  } catch (e) {
    return handleError(e);
  }
}
