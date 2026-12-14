import Link from 'next/link';
import { Logo } from '@/components/shared/Logo';
import { HeroArch } from '@/components/shared/HeroArch';
import { ThemeToggle } from '@/components/shared/ThemeToggle';
import { LanguageToggle } from '@/components/shared/LanguageToggle';

/** Auth pages: cream sheet, form on one side, arch illustration on the other. */
export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="px-3 py-3 sm:px-10 sm:py-10">
      <div className="sheet min-h-[calc(100vh-24px)] sm:min-h-[calc(100vh-80px)]">
        <div className="flex flex-wrap items-stretch">
          <div className="flex min-w-0 flex-[1_1_460px] flex-col px-5 py-7 sm:px-14">
            <div className="flex items-center justify-between gap-3">
              <Link href="/" className="text-[20px] font-medium uppercase tracking-[0.32em]" aria-label="TaqreebHub home">
                <Logo markClassName="h-9 w-9" />
              </Link>
              <div className="flex items-center gap-2">
                <LanguageToggle />
                <ThemeToggle />
              </div>
            </div>
            <main id="main" className="flex flex-1 flex-col justify-center py-10">
              <div className="mx-auto w-full max-w-[440px]">{children}</div>
            </main>
          </div>
          <div className="relative hidden min-h-[560px] min-w-0 flex-[1_1_460px] lg:block">
            <HeroArch />
            <span aria-hidden="true" className="orb orb-pink bottom-[18%] start-[8%] h-[84px] w-[84px]" />
            <span aria-hidden="true" className="orb orb-violet right-[10%] top-[14%] h-[58px] w-[58px]" />
            <div className="glass absolute inset-x-[8%] bottom-10 z-[2] rounded-[28px] p-6">
              <p className="font-serif text-[26px] font-light leading-snug text-[#2B2124]">
                “We booked our <em className="text-mauve">walima</em> in ten minutes, and the invoice was in my inbox before I closed the app.”
              </p>
              <p className="mt-3 text-sm font-semibold text-[#5A4A4F]">Ayesha K., Karachi</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
