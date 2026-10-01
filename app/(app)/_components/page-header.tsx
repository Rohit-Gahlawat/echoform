import type { ReactNode } from "react";

export function PageHeader({ title, description, action }: { title: string; description?: string; action?: ReactNode }) {
  return (
    <div className="mb-7 flex flex-wrap items-end justify-between gap-4">
      <div className="min-w-0">
        <h1 className="font-display text-[34px] font-normal leading-[1.05] tracking-[-0.015em] text-ink sm:text-[42px]">{title}</h1>
        {description ? <p className="mt-2 max-w-2xl text-[15px] text-ink-muted">{description}</p> : null}
      </div>
      {action}
    </div>
  );
}
