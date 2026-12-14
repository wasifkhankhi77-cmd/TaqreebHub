import type { Metadata } from 'next';
import { PageHeader } from '@/components/layout/PageHeader';
import { PricingRulesManager } from '@/components/dashboard/PricingRulesManager';

export const metadata: Metadata = { title: 'Pricing rules', description: 'Configure dynamic pricing.', robots: { index: false, follow: false } };

export default function PricingRulesPage() {
  return (
    <>
      <PageHeader title="Dynamic" emphasis="pricing" />
      <PricingRulesManager />
    </>
  );
}
