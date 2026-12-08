"use client";

import Button from "@/components/Button";

// Shown when the admin service is unreachable or returns an unexpected error.
// No error details are displayed to avoid leaking internals.
export default function PanelError({ reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return (
    <div role="alert" className="rounded-[28px] border border-line bg-surface p-8 text-center sm:p-12">
      <p className="eyebrow mb-3">Something went wrong</p>
      <h1 className="font-display text-3xl font-semibold tracking-tight">We couldn’t load this page</h1>
      <p className="mx-auto mt-3 max-w-md text-muted">
        The admin service may be unavailable. Please check that the backend is running and try again.
      </p>
      <Button onClick={reset} className="mt-8">
        Try again
      </Button>
    </div>
  );
}
