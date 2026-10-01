import { cn } from "@/lib/cn";
import type { ReactNode } from "react";

/** A white surface lifted off the cream page by a thin warm border. No shadow. */
export function Card({ className, children }: { className?: string; children: ReactNode }) {
  return <div className={cn("rounded-xl border border-hairline bg-surface", className)}>{children}</div>;
}

export function CardHeader({ title, description, action }: { title: string; description?: string; action?: ReactNode }) {
  return (
    <div className="flex flex-wrap items-start justify-between gap-x-4 gap-y-2 border-b border-hairline-soft px-5 py-4 sm:px-6">
      <div className="min-w-0">
        <h2 className="text-[12px] font-semibold uppercase leading-snug tracking-[0.06em] text-ink">{title}</h2>
        {description ? <p className="mt-1 text-sm text-ink-muted">{description}</p> : null}
      </div>
      {action}
    </div>
  );
}

export function CardBody({ className, children }: { className?: string; children: ReactNode }) {
  return <div className={cn("px-5 py-5 sm:px-6", className)}>{children}</div>;
}
