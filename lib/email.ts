import 'server-only';
import nodemailer from 'nodemailer';
import { formatDate, formatPKR } from '@/lib/utils';

const APP_URL = process.env.NEXT_PUBLIC_APP_URL || process.env.NEXTAUTH_URL || 'http://localhost:3000';

function getTransport() {
  const { EMAIL_HOST, EMAIL_PORT, EMAIL_USER, EMAIL_PASS } = process.env;
  if (!EMAIL_HOST || !EMAIL_USER || !EMAIL_PASS || EMAIL_USER.includes('your_email')) return null;
  const port = Number(EMAIL_PORT) || 587;
  return nodemailer.createTransport({
    host: EMAIL_HOST,
    port,
    secure: port === 465,
    auth: { user: EMAIL_USER, pass: EMAIL_PASS },
  });
}

export async function sendEmail(opts: { to: string; subject: string; html: string }): Promise<boolean> {
  const transport = getTransport();
  const from = process.env.EMAIL_FROM || `TaqreebHub <${process.env.EMAIL_USER ?? 'no-reply@taqreebhub.com'}>`;
  if (!transport) {
    console.log(`\n[email:dev] (SMTP not configured) → ${opts.to}\n  Subject: ${opts.subject}\n`);
    return false;
  }
  try {
    await transport.sendMail({ from, ...opts });
    return true;
  } catch (err) {
    // Email must never break the main request.
    console.error('[email] failed to send:', err);
    return false;
  }
}

function layout(title: string, body: string, cta?: { label: string; href: string }) {
  return `<!doctype html><html><body style="margin:0;background:#EFD8D0;padding:28px 12px;font-family:'Helvetica Neue',Arial,sans-serif;color:#2B2124">
  <table role="presentation" width="100%" style="max-width:560px;margin:0 auto"><tr><td>
    <div style="text-align:center;padding-bottom:14px;font-family:Georgia,serif;font-size:26px;color:#2B2124">Taqreeb<span style="color:#86525D;font-style:italic">Hub</span></div>
    <div style="background:#F9F5F1;border-radius:24px;padding:32px 30px;border:1px solid rgba(70,45,50,.1)">
      <h1 style="font-family:Georgia,serif;font-weight:500;font-size:24px;margin:0 0 14px;color:#2B2124">${title}</h1>
      <div style="font-size:15px;line-height:1.65;color:#4a3d41">${body}</div>
      ${
        cta
          ? `<div style="margin-top:26px"><a href="${cta.href}" style="display:inline-block;background:#86525D;color:#fff;text-decoration:none;padding:13px 28px;border-radius:999px;font-weight:600;font-size:15px">${cta.label}</a></div>`
          : ''
      }
    </div>
    <p style="text-align:center;font-size:12px;color:#6B5B5F;margin-top:16px">© ${new Date().getFullYear()} TaqreebHub · Book halls. Celebrate moments.</p>
  </td></tr></table></body></html>`;
}

const row = (k: string, v: string) =>
  `<tr><td style="padding:6px 0;color:#6B5B5F;width:40%">${k}</td><td style="padding:6px 0;font-weight:600;color:#2B2124">${v}</td></tr>`;

export interface BookingMailData {
  to: string;
  name: string;
  bookingId: string;
  hallName: string;
  startDate: Date | string;
  endDate: Date | string;
  eventType: string;
  guestCount: number;
  finalPrice: number;
  advancePaid?: number;
}

export function sendBookingConfirmation(d: BookingMailData) {
  const html = layout(
    'Booking request received',
    `<p>Hi ${d.name}, thank you for choosing TaqreebHub. Your request is with the hall owner and you will hear back soon.</p>
     <table role="presentation" width="100%" style="margin-top:12px;border-top:1px solid #e6dcd8">
       ${row('Booking ID', d.bookingId)}${row('Hall', d.hallName)}
       ${row('Dates', `${formatDate(d.startDate)} → ${formatDate(d.endDate)}`)}
       ${row('Event', `${d.eventType} · ${d.guestCount} guests`)}
       ${row('Total', formatPKR(d.finalPrice))}
       ${d.advancePaid ? row('Advance due', formatPKR(d.advancePaid)) : ''}
     </table>`,
    { label: 'View my bookings', href: `${APP_URL}/bookings` }
  );
  return sendEmail({ to: d.to, subject: `Booking received · ${d.bookingId}`, html });
}

export function sendBookingStatusEmail(d: BookingMailData & { status: string; reason?: string }) {
  const label = d.status.charAt(0).toUpperCase() + d.status.slice(1);
  const intro =
    d.status === 'approved'
      ? 'Great news, your booking has been approved. Your invoice is ready in your dashboard.'
      : d.status === 'rejected'
        ? 'Unfortunately the hall owner could not accept this booking.'
        : d.status === 'completed'
          ? 'We hope your event was wonderful. You can now leave a review for the hall.'
          : 'Your booking status has changed.';
  const html = layout(
    `Booking ${label}`,
    `<p>Hi ${d.name}, ${intro}</p>
     ${d.reason ? `<p style="background:#FADBD8;color:#8C1D18;padding:12px 14px;border-radius:14px"><b>Reason:</b> ${d.reason}</p>` : ''}
     <table role="presentation" width="100%" style="margin-top:12px;border-top:1px solid #e6dcd8">
       ${row('Booking ID', d.bookingId)}${row('Hall', d.hallName)}
       ${row('Dates', `${formatDate(d.startDate)} → ${formatDate(d.endDate)}`)}
       ${row('Status', label)}
     </table>`,
    { label: 'Open dashboard', href: `${APP_URL}/bookings` }
  );
  return sendEmail({ to: d.to, subject: `Booking ${label.toLowerCase()} · ${d.bookingId}`, html });
}

export function sendWaitlistPromotion(d: {
  to: string;
  name: string;
  hallName: string;
  startDate: Date | string;
  endDate: Date | string;
  hallSlug: string;
}) {
  const html = layout(
    'A date just opened up! 🎉',
    `<p>Hi ${d.name}, good news. <b>${d.hallName}</b> is now available for <b>${formatDate(d.startDate)} → ${formatDate(d.endDate)}</b>, and you were first on the waitlist.</p>
     <p>Book it quickly before someone else does.</p>`,
    { label: 'Book now', href: `${APP_URL}/halls/${d.hallSlug}` }
  );
  return sendEmail({ to: d.to, subject: `${d.hallName} is available for your dates`, html });
}

export function sendPasswordReset(d: { to: string; name: string; token: string }) {
  const href = `${APP_URL}/forgot-password?token=${d.token}`;
  const html = layout(
    'Reset your password',
    `<p>Hi ${d.name}, we received a request to reset your TaqreebHub password. This link is valid for 1 hour.</p>
     <p>If this wasn't you, you can safely ignore this email.</p>`,
    { label: 'Choose a new password', href }
  );
  return sendEmail({ to: d.to, subject: 'Reset your TaqreebHub password', html });
}
