import { cn } from "@/lib/cn";
import type { ReactNode } from "react";

type Tone = "neutral" | "positive" | "negative" | "info" | "warning" | "ai";

const tones: Record<Tone, string> = {
  neutral: "bg-surface-2 text-ink-muted",
  positive: "bg-emerald-50 text-emerald-800 ring-1 ring-inset ring-emerald-700/15",
  negative: "bg-red-50 text-red-800 ring-1 ring-inset ring-red-700/15",
  info: "bg-surface text-ink ring-1 ring-inset ring-hairline",
  warning: "bg-amber-50 text-amber-900 ring-1 ring-inset ring-amber-700/20",
  ai: "bg-ai-soft text-ai-ink ring-1 ring-inset ring-ai/20",
};

export function Badge({ tone = "neutral", children, className }: { tone?: Tone; children: ReactNode; className?: string }) {
  return (
    <span
      className={cn(
        "inline-flex items-center whitespace-nowrap rounded-md px-2 py-0.5 text-xs font-medium",
        tones[tone],
        className,
      )}
    >
      {children}
    </span>
  );
}
