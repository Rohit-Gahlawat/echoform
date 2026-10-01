"use client";

import { useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { ErrorState } from "@/components/ui/states";

/** Catches anything a page inside the app does not handle itself. The menu stays visible. */
export default function AppError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error("App error boundary:", error);
  }, [error]);

  return (
    <Card>
      <ErrorState
        title="Something went wrong on this page"
        description="Try again. If it keeps happening, use the menu to go somewhere else."
        action={<Button onClick={reset}>Try again</Button>}
      />
    </Card>
  );
}
