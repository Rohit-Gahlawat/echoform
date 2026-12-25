/** The EchoForm mark: a ring for the customer's voice, and an orange dot for the model that reads the feedback. */
export function LogoMark({ size = 28 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 32 32" aria-hidden="true" focusable="false">
      <rect width="32" height="32" rx="8" fill="#111111" />
      <circle cx="16" cy="16" r="7.5" fill="none" stroke="#ffffff" strokeWidth="3" />
      <circle cx="22.4" cy="9.6" r="3" fill="#d14500" />
    </svg>
  );
}

export function Logo() {
  return (
    <span className="flex items-center gap-2 text-[17px] font-semibold tracking-tight text-ink">
      <LogoMark />
      EchoForm
    </span>
  );
}
