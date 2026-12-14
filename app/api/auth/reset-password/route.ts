import crypto from 'crypto';
import bcrypt from 'bcryptjs';
import { connectDB } from '@/lib/db';
import User from '@/models/User';
import { resetPasswordSchema } from '@/lib/validators';
import { fail, handleError, ok, parseBody } from '@/lib/api';

export const runtime = 'nodejs';

export async function POST(req: Request) {
  try {
    const body = await parseBody(req, resetPasswordSchema);
    if ('error' in body) return body.error;
    await connectDB();
    const hash = crypto.createHash('sha256').update(body.data.token).digest('hex');
    const user = await User.findOne({ resetTokenHash: hash, resetTokenExpires: { $gt: new Date() } }).select(
      '+resetTokenHash +resetTokenExpires +password'
    );
    if (!user) return fail('This reset link is invalid or has expired', 400);
    user.password = await bcrypt.hash(body.data.password, 12);
    user.resetTokenHash = undefined;
    user.resetTokenExpires = undefined;
    await user.save();
    return ok({ message: 'Password updated. You can log in now.' });
  } catch (e) {
    return handleError(e);
  }
}
