import { cn } from "@/lib/cn";
import type { ButtonHTMLAttributes } from "react";

/** `ai` is orange and marks an action that calls the model. Use it for nothing else. */
type Variant = "primary" | "secondary" | "ghost" | "danger" | "ai";
type Size = "sm" | "md";

const variants: Record<Variant, string> = {
  primary: "bg-ink text-white hover:bg-ink-hover",
  secondary: "border border-hairline-strong bg-surface text-ink hover:border-ink hover:bg-canvas",
  ghost: "text-ink-muted hover:bg-surface-2 hover:text-ink",
  danger: "bg-red-700 text-white hover:bg-red-800",
  ai: "bg-ai text-white hover:bg-ai-hover",
};

const sizes: Record<Size, string> = {
  sm: "h-9 px-3.5 text-sm",
  md: "h-10 px-[18px] text-[15px]",
};

type Props = ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: Variant;
  size?: Size;
};

export function Button({ variant = "primary", size = "md", className, ...props }: Props) {
  return (
    <button
      className={cn(
        "inline-flex select-none items-center justify-center gap-2 rounded-lg font-medium",
        "transition-[background-color,border-color,color,transform] duration-150 active:translate-y-px",
        "focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink",
        "disabled:pointer-events-none disabled:opacity-45",
        variants[variant],
        sizes[size],
        className,
      )}
      {...props}
    />
  );
}
