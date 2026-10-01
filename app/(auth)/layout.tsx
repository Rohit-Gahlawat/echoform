import { Logo } from "@/components/ui/logo";

export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="mx-auto grid min-h-screen max-w-6xl content-center gap-8 px-4 py-10 sm:px-6 lg:grid-cols-[minmax(0,1fr)_420px] lg:items-center lg:gap-20">
      <div>
        <Logo />
        <p className="mt-8 max-w-md text-[30px] font-medium leading-[1.1] tracking-display text-ink sm:mt-10 sm:text-[44px]">
          Close the loop on customer feedback.
        </p>
        <p className="mt-4 hidden max-w-md text-[17px] leading-relaxed text-ink-muted sm:block">
          LOOP reads every ticket, review and survey answer, sorts them into themes, and shows you
          which problems are growing. Every answer it gives points back to the feedback it came from.
        </p>
      </div>
      <main id="main" className="w-full">
        {children}
      </main>
    </div>
  );
}
