import { NextResponse } from 'next/server';
import { connectDB } from '@/lib/db';
import Booking from '@/models/Booking';
import { appUrl, getJazzCashConfig, verifyHash } from '@/lib/jazzcash';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

const back = (result: 'success' | 'failed' | 'error') => NextResponse.redirect(`${appUrl()}/bookings?payment=${result}`, 303);

/**
 * JazzCash POSTs the result here (through the customer's browser, so no session cookie is available).
 * The request is trusted only if its secure hash verifies; the booking is found by our own transaction reference.
 */
export async function POST(req: Request) {
  try {
    const cfg = getJazzCashConfig();
    if (!cfg.configured) return back('error');

    const form = await req.formData();
    const fields: Record<string, string> = {};
    form.forEach((v, k) => {
      if (typeof v === 'string') fields[k] = v;
    });

    if (!verifyHash(fields, cfg.salt)) {
      console.error('[jazzcash] invalid secure hash on callback');
      return back('error');
    }

    await connectDB();
    const booking = await Booking.findOne({ paymentRef: fields.pp_TxnRefNo ?? '' });
    if (!booking || !fields.pp_TxnRefNo) return back('error');
    if (booking.paymentStatus === 'paid') return back('success');

    const amountMatches = Number(fields.pp_Amount) === Math.round(booking.advancePaid * 100);
    if (fields.pp_ResponseCode === '000' && amountMatches) {
      booking.paymentStatus = 'paid';
      booking.paidAmount = booking.advancePaid;
      booking.paidAt = new Date();
      await booking.save();
      return back('success');
    }
    booking.paymentStatus = 'failed';
    await booking.save();
    return back('failed');
  } catch (err) {
    console.error('[jazzcash] callback error', err);
    return back('error');
  }
}

export async function GET() {
  return NextResponse.redirect(`${appUrl()}/bookings`, 303);
}
