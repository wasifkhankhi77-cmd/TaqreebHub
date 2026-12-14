import { connectDB } from '@/lib/db';
import Hall from '@/models/Hall';
import { pricingCalcSchema } from '@/lib/validators';
import { fail, handleError, ok, parseBody } from '@/lib/api';
import { calculatePrice, advanceAmount } from '@/lib/pricing';
import { getActiveRules, getSettings } from '@/lib/booking-service';

export const runtime = 'nodejs';

/** POST /api/pricing/calculate : live price breakdown for a hall + date range. Public. */
export async function POST(req: Request) {
  try {
    const body = await parseBody(req, pricingCalcSchema);
    if ('error' in body) return body.error;
    const { hallId, startDate, endDate } = body.data;
    if (new Date(endDate) < new Date(startDate)) return fail('End date must be on or after the start date', 422);
    await connectDB();
    const hall = await Hall.findById(hallId).lean();
    if (!hall) return fail('Hall not found', 404);
    const [rules, settings] = await Promise.all([getActiveRules(), getSettings()]);
    const price = calculatePrice({ basePrice: hall.basePrice, startDate, endDate, rules });
    return ok({
      ...price,
      advancePercent: settings.advancePercent,
      advanceAmount: advanceAmount(price.finalPrice, settings.advancePercent),
    });
  } catch (e) {
    return handleError(e);
  }
}
