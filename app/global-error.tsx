"use client";

import { useEffect } from "react";
import "./globals.css";

/** Last resort. This replaces the whole page when even the root layout fails. */
export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error("Root error boundary:", error);
  }, [error]);

  return (
    <html lang="en">
      <body className="bg-slate-50 text-slate-900 antialiased">
        <main className="flex min-h-screen flex-col items-center justify-center px-4 py-12 text-center">
          <h1 className="text-2xl font-semibold tracking-tight">Something broke</h1>
          <p className="mt-3 max-w-sm text-sm text-slate-600">
            The app ran into a problem it could not fix on its own. Try again. If it keeps
            happening, reload the page.
          </p>
          <button
            onClick={reset}
            className="mt-6 inline-flex h-10 items-center rounded-md bg-indigo-600 px-4 text-sm font-medium text-white hover:bg-indigo-700 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600"
          >
            Try again
          </button>
        </main>
      </body>
    </html>
  );
}
