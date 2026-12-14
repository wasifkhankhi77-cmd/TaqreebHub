'use client';

import * as React from 'react';
import { toast } from 'sonner';
import { Eye, Download, CheckCircle2, Undo2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Modal } from '@/components/ui/modal';
import { StatusBadge } from '@/components/ui/badge';
import { EmptyState } from '@/components/ui/empty-state';
import { Skeleton } from '@/components/ui/card';
import { InvoiceActions, InvoiceView, downloadInvoicePdf, type InvoiceData } from '@/components/invoice/InvoicePDF';
import { formatDate, formatPKR } from '@/lib/utils';

/** Invoice history. Customers can view/download; admins can also mark paid/unpaid. */
export function InvoiceList({ canManage = false }: { canManage?: boolean }) {
  const [items, setItems] = React.useState<InvoiceData[] | null>(null);
  const [open, setOpen] = React.useState<InvoiceData | null>(null);
  const [busy, setBusy] = React.useState<string | null>(null);

  const load = React.useCallback(async () => {
    try {
      const res = await fetch('/api/invoices');
      const json = await res.json();
      setItems(res.ok ? json.data : []);
    } catch {
      toast.error('Could not load invoices');
      setItems([]);
    }
  }, []);
  React.useEffect(() => {
    load();
  }, [load]);

  const mark = async (inv: InvoiceData, status: 'paid' | 'unpaid') => {
    setBusy(inv._id);
    try {
      const res = await fetch(`/api/invoices/${inv._id}`, { method: 'PATCH', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ status }) });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error);
      toast.success(`Invoice marked ${status}`);
      await load();
    } catch (e) {
      toast.error((e as Error).message || 'Could not update invoice');
    } finally {
      setBusy(null);
    }
  };

  if (items === null)
    return (
      <div className="flex flex-col gap-3">
        {[0, 1, 2].map((i) => (
          <Skeleton key={i} className="h-20" />
        ))}
      </div>
    );
  if (!items.length) return <EmptyState title="No invoices yet" description="An invoice is created automatically when a booking is approved." />;

  return (
    <>
      <ul className="flex flex-col gap-3">
        {items.map((inv) => (
          <li key={inv._id} className="surface flex flex-wrap items-center gap-4 p-4 sm:p-5">
            <div className="flex min-w-0 flex-[2_1_220px] flex-col gap-0.5">
              <span className="text-xs font-extrabold tracking-wider text-muted">{inv.invoiceNumber}</span>
              <span className="truncate font-serif text-xl">{inv.hallId?.name ?? 'Hall'}</span>
              <span className="text-sm text-muted">
                Issued {formatDate(inv.issuedAt)}
                {canManage && inv.userId ? ` · ${inv.userId.name}` : ''}
              </span>
            </div>
            <div className="flex flex-col items-start gap-1.5 sm:items-end">
              <StatusBadge status={inv.status} />
              <span className="font-serif text-2xl leading-none">{formatPKR(inv.amount)}</span>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <Button size="sm" variant="glass" onClick={() => setOpen(inv)}>
                <Eye className="h-4 w-4" /> View
              </Button>
              <Button size="sm" variant="primary" onClick={() => downloadInvoicePdf(inv).catch(() => toast.error('Could not create PDF'))}>
                <Download className="h-4 w-4" /> PDF
              </Button>
              {canManage &&
                (inv.status === 'unpaid' ? (
                  <Button size="sm" variant="success" loading={busy === inv._id} onClick={() => mark(inv, 'paid')}>
                    <CheckCircle2 className="h-4 w-4" /> Mark paid
                  </Button>
                ) : (
                  <Button size="sm" variant="ghost" loading={busy === inv._id} onClick={() => mark(inv, 'unpaid')}>
                    <Undo2 className="h-4 w-4" /> Unpaid
                  </Button>
                ))}
            </div>
          </li>
        ))}
      </ul>

      <Modal open={!!open} onClose={() => setOpen(null)} title="Invoice" className="sm:max-w-3xl">
        {open && (
          <div className="flex flex-col gap-5">
            <InvoiceView invoice={open} />
            <InvoiceActions invoice={open} />
          </div>
        )}
      </Modal>
    </>
  );
}
