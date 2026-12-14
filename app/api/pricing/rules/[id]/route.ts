import { connectDB } from '@/lib/db';
import PricingRule from '@/models/PricingRule';
import { pricingRuleSchema } from '@/lib/validators';
import { fail, handleError, isObjectId, ok, parseBody, requireUser } from '@/lib/api';

export const runtime = 'nodejs';
type Ctx = { params: { id: string } };

export async function PUT(req: Request, { params }: Ctx) {
  try {
    const auth = await requireUser(['super-admin']);
    if ('error' in auth) return auth.error;
    if (!isObjectId(params.id)) return fail('Invalid id', 422);
    const body = await parseBody(req, pricingRuleSchema);
    if ('error' in body) return body.error;
    await connectDB();
    const d = body.data;
    const rule = await PricingRule.findByIdAndUpdate(
      params.id,
      {
        name: d.name,
        type: d.type,
        condition: { months: d.months, days: d.days, daysBefore: d.daysBefore },
        adjustment: d.adjustment,
        isActive: d.isActive,
      },
      { new: true }
    ).lean();
    if (!rule) return fail('Rule not found', 404);
    return ok(rule);
  } catch (e) {
    return handleError(e);
  }
}

export async function DELETE(_req: Request, { params }: Ctx) {
  try {
    const auth = await requireUser(['super-admin']);
    if ('error' in auth) return auth.error;
    if (!isObjectId(params.id)) return fail('Invalid id', 422);
    await connectDB();
    const rule = await PricingRule.findByIdAndDelete(params.id);
    if (!rule) return fail('Rule not found', 404);
    return ok({ deleted: true });
  } catch (e) {
    return handleError(e);
  }
}
