import type { Metadata } from 'next';
import { PageHeader } from '@/components/layout/PageHeader';
import { InvoiceList } from '@/components/invoice/InvoiceList';

export const metadata: Metadata = { title: 'Invoices', description: 'Invoices for your halls.', robots: { index: false, follow: false } };

export default function AdminInvoicesPage() {
  return (
    <>
      <PageHeader title="Hall" emphasis="invoices" />
      <InvoiceList canManage />
    </>
  );
}
