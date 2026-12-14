'use client';

import * as React from 'react';
import { Download, Printer } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { StatusBadge } from '@/components/ui/badge';
import { formatDate, formatPKR } from '@/lib/utils';

export interface InvoiceData {
  _id: string;
  invoiceNumber: string;
  amount: number;
  status: 'paid' | 'unpaid';
  issuedAt: string;
  bookingId: {
    bookingId: string;
    startDate: string;
    endDate: string;
    eventType: string;
    guestCount: number;
    basePrice: number;
    finalPrice: number;
    advancePaid: number;
    priceBreakdown?: {
      base: number;
      days: number;
      surcharges?: { label: string; percent: number; amount: number }[];
      discounts?: { label: string; percent: number; amount: number }[];
      discount?: number;
    };
  } | null;
  userId: { name: string; email: string; phone?: string; city?: string } | null;
  hallId: { name: string; address?: string; city?: string } | null;
}

const rs = (n: number) => 'Rs ' + Math.round(n).toLocaleString('en-PK');

/** Builds lines for the price table from the saved breakdown. */
function buildLines(inv: InvoiceData) {
  const b = inv.bookingId;
  const pb = b?.priceBreakdown;
  const lines: { label: string; amount: number; kind: 'base' | 'plus' | 'minus' }[] = [];
  if (!b) return lines;
  lines.push({ label: `Hall rental (${pb?.days ?? 1} day${(pb?.days ?? 1) > 1 ? 's' : ''})`, amount: pb?.base ?? b.basePrice, kind: 'base' });
  (pb?.surcharges ?? []).forEach((s) => lines.push({ label: `${s.label} (+${s.percent}%)`, amount: s.amount, kind: 'plus' }));
  (pb?.discounts ?? []).forEach((s) => lines.push({ label: `${s.label} (${s.percent}%)`, amount: s.amount, kind: 'minus' }));
  return lines;
}

/** Generates a professional vector PDF with jsPDF and triggers a download. */
export async function downloadInvoicePdf(inv: InvoiceData) {
  const { jsPDF } = await import('jspdf');
  const doc = new jsPDF({ unit: 'pt', format: 'a4' });
  const W = doc.internal.pageSize.getWidth();
  const M = 48;
  const MAUVE: [number, number, number] = [134, 82, 93];
  const INK: [number, number, number] = [43, 33, 36];
  const MUTED: [number, number, number] = [107, 91, 95];
  const b = inv.bookingId;

  // Header band + logo
  doc.setFillColor(...MAUVE);
  doc.rect(0, 0, W, 120, 'F');
  doc.setFillColor(255, 255, 255);
  doc.circle(M + 22, 60, 22, 'F');
  doc.setTextColor(...MAUVE);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(24);
  doc.text('T', M + 22, 69, { align: 'center' });
  doc.setTextColor(255, 255, 255);
  doc.setFontSize(20);
  doc.text('TAQREEBHUB', M + 58, 56);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(10);
  doc.text('Book halls. Celebrate moments.', M + 58, 74);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(28);
  doc.text('INVOICE', W - M, 62, { align: 'right' });
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(10);
  doc.text(inv.invoiceNumber, W - M, 80, { align: 'right' });

  // Meta
  let y = 160;
  doc.setTextColor(...MUTED);
  doc.setFontSize(9);
  doc.setFont('helvetica', 'bold');
  doc.text('BILLED TO', M, y);
  doc.text('ISSUED', W / 2 + 20, y);
  doc.text('BOOKING ID', W - M - 120, y);
  doc.setTextColor(...INK);
  doc.setFontSize(11);
  doc.text(inv.userId?.name ?? 'Customer', M, y + 18);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(10);
  doc.setTextColor(...MUTED);
  doc.text(inv.userId?.email ?? '', M, y + 33);
  if (inv.userId?.phone) doc.text(inv.userId.phone, M, y + 47);
  doc.setTextColor(...INK);
  doc.text(formatDate(inv.issuedAt), W / 2 + 20, y + 18);
  doc.text(b?.bookingId ?? '-', W - M - 120, y + 18);

  // Event box
  y += 82;
  doc.setFillColor(243, 236, 231);
  doc.roundedRect(M, y, W - M * 2, 92, 10, 10, 'F');
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(9);
  doc.setTextColor(...MUTED);
  doc.text('VENUE', M + 18, y + 24);
  doc.text('EVENT DATES', M + 250, y + 24);
  doc.setFontSize(12);
  doc.setTextColor(...INK);
  doc.text(inv.hallId?.name ?? 'Hall', M + 18, y + 44);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(10);
  doc.setTextColor(...MUTED);
  const addr = [inv.hallId?.address, inv.hallId?.city].filter(Boolean).join(', ');
  doc.text(doc.splitTextToSize(addr, 210), M + 18, y + 60);
  doc.setTextColor(...INK);
  if (b) {
    const same = b.startDate.slice(0, 10) === b.endDate.slice(0, 10);
    doc.text(same ? formatDate(b.startDate) : `${formatDate(b.startDate)}  to  ${formatDate(b.endDate)}`, M + 250, y + 44);
    doc.setTextColor(...MUTED);
    doc.text(`${b.eventType} · ${b.guestCount} guests`, M + 250, y + 60);
  }

  // Price table
  y += 128;
  doc.setFillColor(...MAUVE);
  doc.roundedRect(M, y, W - M * 2, 28, 6, 6, 'F');
  doc.setTextColor(255, 255, 255);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(10);
  doc.text('DESCRIPTION', M + 14, y + 18);
  doc.text('AMOUNT', W - M - 14, y + 18, { align: 'right' });
  y += 28;
  const lines = buildLines(inv);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(11);
  lines.forEach((l, i) => {
    if (i % 2 === 1) {
      doc.setFillColor(249, 245, 241);
      doc.rect(M, y, W - M * 2, 30, 'F');
    }
    doc.setTextColor(...INK);
    doc.text(l.label, M + 14, y + 19);
    if (l.kind === 'minus') doc.setTextColor(15, 138, 87);
    else if (l.kind === 'plus') doc.setTextColor(163, 96, 0);
    doc.text(`${l.kind === 'plus' ? '+ ' : l.kind === 'minus' ? '- ' : ''}${rs(l.amount)}`, W - M - 14, y + 19, { align: 'right' });
    y += 30;
  });

  // Totals
  y += 14;
  const total = b?.finalPrice ?? inv.amount;
  const advance = b?.advancePaid ?? 0;
  doc.setDrawColor(230, 220, 216);
  doc.line(W - M - 230, y, W - M, y);
  y += 24;
  doc.setTextColor(...MUTED);
  doc.setFontSize(10);
  doc.text('Advance payment', W - M - 230, y);
  doc.setTextColor(...INK);
  doc.text(rs(advance), W - M, y, { align: 'right' });
  y += 20;
  doc.setTextColor(...MUTED);
  doc.text('Balance due', W - M - 230, y);
  doc.setTextColor(...INK);
  doc.text(rs(Math.max(0, total - (inv.status === 'paid' ? total : advance))), W - M, y, { align: 'right' });
  y += 14;
  doc.setFillColor(...MAUVE);
  doc.roundedRect(W - M - 230, y, 230, 44, 8, 8, 'F');
  doc.setTextColor(255, 255, 255);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(11);
  doc.text('TOTAL', W - M - 214, y + 27);
  doc.setFontSize(16);
  doc.text(rs(total), W - M - 14, y + 29, { align: 'right' });

  // Status stamp
  const paid = inv.status === 'paid';
  doc.setDrawColor(...(paid ? ([15, 138, 87] as [number, number, number]) : ([199, 119, 0] as [number, number, number])));
  doc.setTextColor(...(paid ? ([15, 138, 87] as [number, number, number]) : ([199, 119, 0] as [number, number, number])));
  doc.setLineWidth(2);
  doc.roundedRect(M, y + 4, 120, 36, 8, 8, 'S');
  doc.setFontSize(15);
  doc.text(paid ? 'PAID' : 'UNPAID', M + 60, y + 28, { align: 'center' });

  // Footer
  const H = doc.internal.pageSize.getHeight();
  doc.setDrawColor(230, 220, 216);
  doc.setLineWidth(0.5);
  doc.line(M, H - 70, W - M, H - 70);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9);
  doc.setTextColor(...MUTED);
  doc.text('Thank you for booking with TaqreebHub. The balance is payable to the hall owner before the event.', W / 2, H - 50, { align: 'center' });
  doc.text('This is a computer generated invoice and needs no signature.', W / 2, H - 36, { align: 'center' });

  doc.save(`${inv.invoiceNumber}.pdf`);
}

/** On-screen invoice (also the print layout, see .invoice-print in globals.css). */
export function InvoiceView({ invoice }: { invoice: InvoiceData }) {
  const b = invoice.bookingId;
  const lines = buildLines(invoice);
  return (
    <div className="invoice-print overflow-hidden rounded-[24px] border border-line bg-white text-[#2B2124] shadow-soft">
      <div className="flex flex-wrap items-center justify-between gap-4 bg-[#86525D] px-7 py-6 text-white">
        <div className="flex items-center gap-3">
          <span className="inline-flex h-11 w-11 items-center justify-center rounded-full bg-white font-serif text-2xl text-[#86525D]">T</span>
          <div>
            <p className="text-lg font-bold tracking-[0.2em]">TAQREEBHUB</p>
            <p className="text-xs opacity-80">Book halls. Celebrate moments.</p>
          </div>
        </div>
        <div className="text-end">
          <p className="font-serif text-3xl">INVOICE</p>
          <p className="text-xs opacity-90">{invoice.invoiceNumber}</p>
        </div>
      </div>
      <div className="grid gap-6 p-7 sm:grid-cols-3">
        <div>
          <p className="text-[11px] font-extrabold uppercase tracking-wider text-[#6B5B5F]">Billed to</p>
          <p className="mt-1 font-bold">{invoice.userId?.name}</p>
          <p className="text-sm text-[#6B5B5F]">{invoice.userId?.email}</p>
        </div>
        <div>
          <p className="text-[11px] font-extrabold uppercase tracking-wider text-[#6B5B5F]">Venue</p>
          <p className="mt-1 font-bold">{invoice.hallId?.name}</p>
          <p className="text-sm text-[#6B5B5F]">{[invoice.hallId?.address, invoice.hallId?.city].filter(Boolean).join(', ')}</p>
        </div>
        <div>
          <p className="text-[11px] font-extrabold uppercase tracking-wider text-[#6B5B5F]">Booking</p>
          <p className="mt-1 font-bold">{b?.bookingId}</p>
          <p className="text-sm text-[#6B5B5F]">
            {b && formatDate(b.startDate)}
            {b && b.startDate.slice(0, 10) !== b.endDate.slice(0, 10) && ` → ${formatDate(b.endDate)}`}
          </p>
          <p className="text-sm text-[#6B5B5F]">
            {b?.eventType} · {b?.guestCount} guests
          </p>
        </div>
      </div>
      <div className="px-7 pb-7">
        <table className="w-full text-sm">
          <thead>
            <tr className="bg-[#86525D] text-white">
              <th className="rounded-s-lg px-4 py-2.5 text-start text-xs">DESCRIPTION</th>
              <th className="rounded-e-lg px-4 py-2.5 text-end text-xs">AMOUNT</th>
            </tr>
          </thead>
          <tbody>
            {lines.map((l, i) => (
              <tr key={i} className={i % 2 ? 'bg-[#F9F5F1]' : ''}>
                <td className="px-4 py-3">{l.label}</td>
                <td className={`px-4 py-3 text-end font-semibold ${l.kind === 'minus' ? 'text-[#0F8A57]' : l.kind === 'plus' ? 'text-[#A36000]' : ''}`}>
                  {l.kind === 'plus' ? '+ ' : l.kind === 'minus' ? '− ' : ''}
                  {formatPKR(l.amount)}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        <div className="mt-5 flex flex-wrap items-end justify-between gap-4">
          <StatusBadge status={invoice.status} className="px-4 py-2 text-sm" />
          <div className="flex w-full max-w-[260px] flex-col gap-2">
            <div className="flex justify-between text-sm text-[#6B5B5F]">
              <span>Advance</span>
              <span className="font-semibold text-[#2B2124]">{formatPKR(b?.advancePaid ?? 0)}</span>
            </div>
            <div className="flex items-center justify-between rounded-xl bg-[#86525D] px-4 py-3 text-white">
              <span className="text-xs font-bold">TOTAL</span>
              <span className="font-serif text-2xl">{formatPKR(b?.finalPrice ?? invoice.amount)}</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export function InvoiceActions({ invoice }: { invoice: InvoiceData }) {
  const [busy, setBusy] = React.useState(false);
  return (
    <div className="flex flex-wrap gap-3">
      <Button
        variant="primary"
        size="sm"
        loading={busy}
        onClick={async () => {
          setBusy(true);
          try {
            await downloadInvoicePdf(invoice);
          } finally {
            setBusy(false);
          }
        }}
      >
        <Download className="h-4 w-4" /> Download PDF
      </Button>
      <Button variant="glass" size="sm" onClick={() => window.print()}>
        <Printer className="h-4 w-4" /> Print
      </Button>
    </div>
  );
}
