import { Navbar } from '@/components/layout/Navbar';
import { Footer } from '@/components/layout/Footer';
import { CompareBar } from '@/components/halls/CompareBar';

/** Public pages share the blush page + cream rounded sheet from the design. */
export default function PublicLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="px-3 py-3 sm:px-10 sm:py-10">
      <div className="sheet">
        <Navbar />
        <main id="main">{children}</main>
        <Footer />
      </div>
      <CompareBar />
    </div>
  );
}
