import type { Metadata } from "next";
import Link from "next/link";
import { getPrincipal } from "@/lib/auth";
import { Card } from "@/components/ui/card";

export const metadata: Metadata = { title: "No access" };

/**
 * Shown with a real 403 status when a viewer opens a page that only admins and
 * analysts can use. Middleware sends them here.
 */
export default async function ForbiddenPage() {
  const principal = await getPrincipal();

  return (
    <Card>
      <div className="flex flex-col items-center px-6 py-12 text-center">
        <p className="text-sm font-semibold text-red-700">403</p>
        <h1 className="mt-2 text-lg font-semibold text-ink">You do not have access to this page</h1>
        <p className="mt-2 max-w-md text-sm text-ink-muted">
          {principal ? `Your role is ${principal.role.toLowerCase()}. ` : ""}
          Some pages are only for admins and analysts. An admin can change your role in Settings.
        </p>
        <Link
          href="/inbox"
          className="mt-6 inline-flex h-10 items-center rounded-lg bg-ink px-[18px] text-[15px] font-medium text-white hover:bg-ink-hover focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink"
        >
          Back to the inbox
        </Link>
      </div>
    </Card>
  );
}
