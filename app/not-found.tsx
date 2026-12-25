import Link from "next/link";

export default function NotFound() {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center px-4 py-12 text-center">
      <p className="text-sm font-medium text-ink-subtle">404</p>
      <h1 className="mt-2 text-2xl font-semibold tracking-tight text-ink">
        We cannot find that page
      </h1>
      <p className="mt-3 max-w-sm text-sm text-ink-muted">
        The link might be wrong, or the page might have moved. Check the address, or go back to
        the start.
      </p>
      <Link
        href="/"
        className="mt-6 inline-flex h-10 items-center rounded-lg bg-ink px-[18px] text-[15px] font-medium text-white hover:bg-ink-hover focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink"
      >
        Go to EchoForm
      </Link>
    </main>
  );
}
