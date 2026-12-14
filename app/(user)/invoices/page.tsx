import type { Metadata } from 'next';
import { PageHeader } from '@/components/layout/PageHeader';
import { InvoiceList } from '@/components/invoice/InvoiceList';

export const metadata: Metadata = { title: 'My invoices', description: 'Download or print your invoices.', robots: { index: false, follow: false } };

export default function UserInvoicesPage() {
  return (
    <>
      <PageHeader title="My" emphasis="invoices" />
      <InvoiceList />
    </>
  );
}
