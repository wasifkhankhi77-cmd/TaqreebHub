import type { Metadata } from 'next';
import { RegisterForm } from '@/components/forms/RegisterForm';

export const metadata: Metadata = {
  title: 'Create your account',
  description: 'Join TaqreebHub to compare halls, book events, join waitlists and download invoices.',
  alternates: { canonical: '/register' },
  robots: { index: false, follow: true },
};

export default function RegisterPage() {
  return <RegisterForm />;
}
