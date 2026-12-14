import { connectDB } from '@/lib/db';
import PricingRule from '@/models/PricingRule';
import { pricingRuleSchema } from '@/lib/validators';
import { handleError, ok, parseBody, requireUser } from '@/lib/api';

export const runtime = 'nodejs';

/** GET: admins and super-admins can see rules (admins read-only, they can add custom rules). */
export async function GET() {
  try {
    const auth = await requireUser(['admin', 'super-admin']);
    if ('error' in auth) return auth.error;
    await connectDB();
    const rules = await PricingRule.find().sort({ createdAt: 1 }).lean();
    return ok(rules);
  } catch (e) {
    return handleError(e);
  }
}

export async function POST(req: Request) {
  try {
    const auth = await requireUser(['super-admin']);
    if ('error' in auth) return auth.error;
    const body = await parseBody(req, pricingRuleSchema);
    if ('error' in body) return body.error;
    await connectDB();
    const d = body.data;
    const rule = await PricingRule.create({
      name: d.name,
      type: d.type,
      condition: { months: d.months, days: d.days, daysBefore: d.daysBefore },
      adjustment: d.adjustment,
      isActive: d.isActive,
      createdBy: auth.user.id,
    });
    return ok(rule.toObject(), 201);
  } catch (e) {
    return handleError(e);
  }
}
