/**
 * Dynamic pricing engine. Pure functions: usable on the server (API, booking
 * creation) and in the browser (live price preview in the booking form).
 *
 * Rules (defaults, overridable by Super Admin rules):
 *  - Peak months (Nov–Feb, wedding season) ........ +20%
 *  - Weekends (Fri / Sat / Sun) ................... +10%
 *  - Last-minute (event within 7 days) ............ −15%
 */

export interface PricingRuleLike {
  name: string;
  type: 'season' | 'weekend' | 'lastminute' | 'custom';
  condition?: { months?: number[]; days?: number[]; daysBefore?: number };
  adjustment: number; // percent
  isActive?: boolean;
}

export interface PriceLine {
  label: string;
  percent: number;
  amount: number;
}

export interface PriceResult {
  base: number; // per-day base
  days: number;
  subtotal: number; // base * days
  surcharges: PriceLine[];
  discounts: PriceLine[];
  surchargeTotal: number;
  discount: number; // positive number
  finalPrice: number;
  impactPercent: number; // net % vs. subtotal
}

export const DEFAULT_RULES: PricingRuleLike[] = [
  { name: 'Peak wedding season', type: 'season', condition: { months: [11, 12, 1, 2] }, adjustment: 20, isActive: true },
  { name: 'Weekend', type: 'weekend', condition: { days: [5, 6, 0] }, adjustment: 10, isActive: true },
  { name: 'Last-minute deal', type: 'lastminute', condition: { daysBefore: 7 }, adjustment: -15, isActive: true },
];

function eachDay(start: Date, end: Date): Date[] {
  const out: Date[] = [];
  const cur = new Date(start);
  cur.setHours(0, 0, 0, 0);
  const last = new Date(end);
  last.setHours(0, 0, 0, 0);
  while (cur <= last && out.length < 120) {
    out.push(new Date(cur));
    cur.setDate(cur.getDate() + 1);
  }
  return out.length ? out : [new Date(start)];
}

export function calculatePrice(input: {
  basePrice: number;
  startDate: Date | string;
  endDate: Date | string;
  rules?: PricingRuleLike[];
  now?: Date;
}): PriceResult {
  const start = new Date(input.startDate);
  const end = new Date(input.endDate);
  const now = input.now ?? new Date();
  const rules = (input.rules && input.rules.length ? input.rules : DEFAULT_RULES).filter((r) => r.isActive !== false);

  const days = eachDay(start, end);
  const base = Math.round(input.basePrice);
  const subtotal = base * days.length;

  const surchargeMap = new Map<string, PriceLine>();
  const discountMap = new Map<string, PriceLine>();

  const push = (map: Map<string, PriceLine>, label: string, percent: number, amount: number) => {
    const prev = map.get(label);
    if (prev) prev.amount += amount;
    else map.set(label, { label, percent, amount });
  };

  for (const day of days) {
    const month = day.getMonth() + 1;
    const dow = day.getDay();
    const daysUntil = Math.ceil((day.getTime() - new Date(now).setHours(0, 0, 0, 0)) / 86_400_000);

    for (const rule of rules) {
      const c = rule.condition ?? {};
      let applies = false;
      switch (rule.type) {
        case 'season':
          applies = !!c.months?.includes(month);
          break;
        case 'weekend':
          applies = !!c.days?.includes(dow);
          break;
        case 'lastminute':
          applies = daysUntil >= 0 && daysUntil <= (c.daysBefore ?? 0);
          break;
        case 'custom':
          // custom rules may combine months, days and "days before"
          applies =
            !!(c.months?.length || c.days?.length || c.daysBefore) &&
            (!c.months?.length || c.months.includes(month)) &&
            (!c.days?.length || c.days.includes(dow)) &&
            (!c.daysBefore || (daysUntil >= 0 && daysUntil <= c.daysBefore));
          break;
      }
      if (!applies) continue;
      const amount = (base * rule.adjustment) / 100;
      if (rule.adjustment >= 0) push(surchargeMap, rule.name, rule.adjustment, amount);
      else push(discountMap, rule.name, rule.adjustment, Math.abs(amount));
    }
  }

  const surcharges = [...surchargeMap.values()].map((l) => ({ ...l, amount: Math.round(l.amount) }));
  const discounts = [...discountMap.values()].map((l) => ({ ...l, amount: Math.round(l.amount) }));
  const surchargeTotal = surcharges.reduce((s, l) => s + l.amount, 0);
  const discount = discounts.reduce((s, l) => s + l.amount, 0);
  const finalPrice = Math.max(0, subtotal + surchargeTotal - discount);
  const impactPercent = subtotal ? Math.round(((finalPrice - subtotal) / subtotal) * 1000) / 10 : 0;

  return { base, days: days.length, subtotal, surcharges, discounts, surchargeTotal, discount, finalPrice, impactPercent };
}

export function advanceAmount(finalPrice: number, percent: number): number {
  return Math.round((finalPrice * percent) / 100);
}
