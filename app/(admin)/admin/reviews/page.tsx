import type { Metadata } from 'next';
import { PageHeader } from '@/components/layout/PageHeader';
import { ReviewsManager } from '@/components/dashboard/ReviewsManager';

export const metadata: Metadata = { title: 'Reviews', description: 'Read and reply to guest reviews.', robots: { index: false, follow: false } };

export default function AdminReviewsPage() {
  return (
    <>
      <PageHeader title="Guest" emphasis="reviews" />
      <ReviewsManager />
    </>
  );
}
