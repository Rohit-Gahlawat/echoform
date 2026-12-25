import { Logo } from "@/components/ui/logo";

export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <div
      className="relative min-h-screen overflow-hidden"
      // A soft warm light from the top right corner. A plain gradient, so it has no hard edge.
      style={{ backgroundImage: "radial-gradient(1100px 700px at 92% -8%, rgba(209,69,0,0.13), rgba(209,69,0,0.04) 45%, transparent 70%)" }}
    >
      <div className="relative mx-auto grid min-h-screen max-w-6xl content-center gap-8 px-4 py-10 sm:px-6 lg:grid-cols-[minmax(0,1fr)_420px] lg:items-center lg:gap-20">
        <div>
          <Logo />
          <p className="mt-10 text-[12px] font-semibold uppercase tracking-[0.08em] text-ink-muted">
            Customer feedback analysis
          </p>
          <p className="mt-4 max-w-lg font-display text-[38px] font-normal leading-[1.02] tracking-[-0.02em] text-ink sm:text-[58px]">
            Hear what your customers are telling you.
          </p>
          <p className="mt-5 hidden max-w-md text-[17px] leading-relaxed text-ink-muted sm:block">
            EchoForm reads every ticket, review and survey answer, sorts them into themes, and shows you
            which problems are growing. Every answer it gives points back to the feedback it came from.
          </p>
        </div>
        <main id="main" className="w-full">
          {children}
        </main>
      </div>
    </div>
  );
}
