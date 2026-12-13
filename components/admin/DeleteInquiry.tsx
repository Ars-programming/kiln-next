"use client";

import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { adminFetch } from "@/lib/admin/client";

/** Permanent delete with an explicit confirmation step. Archiving stays the reversible option. */
export default function DeleteInquiry({ id, name }: { id: number; name: string }) {
  const router = useRouter();
  const [confirming, setConfirming] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const cancelRef = useRef<HTMLButtonElement>(null);
  const openRef = useRef<HTMLButtonElement>(null);

  // Focus the safe choice when the confirmation appears.
  useEffect(() => {
    if (confirming) cancelRef.current?.focus();
  }, [confirming]);

  const cancel = () => {
    setConfirming(false);
    setError(null);
    requestAnimationFrame(() => openRef.current?.focus());
  };

  const remove = async () => {
    if (busy) return;
    setBusy(true);
    setError(null);
    const result = await adminFetch(`/api/admin/inquiries/${id}`, { method: "DELETE" });
    if (result.ok) {
      router.replace("/admin/inquiries?deleted=1");
      router.refresh();
      return;
    }
    setError(result.message);
    setBusy(false);
  };

  if (!confirming) {
    return (
      <button
        ref={openRef}
        type="button"
        onClick={() => setConfirming(true)}
        className="inline-flex min-h-11 items-center justify-center rounded-full border border-fg/15 px-5 text-sm font-semibold text-muted transition-colors duration-200 hover:border-[#ff7a6b] hover:text-[#ff7a6b] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#ff7a6b]"
      >
        Delete inquiry
      </button>
    );
  }

  return (
    <div
      role="alertdialog"
      aria-labelledby={`delete-${id}-title`}
      aria-describedby={`delete-${id}-desc`}
      onKeyDown={(e) => {
        if (e.key === "Escape" && !busy) cancel();
      }}
      className="flex flex-col gap-4 rounded-2xl border border-[#ff7a6b]/40 bg-[#ff7a6b]/[0.06] p-5"
    >
      <div>
        <p id={`delete-${id}-title`} className="font-display text-base font-semibold text-fg">
          Delete this inquiry permanently?
        </p>
        <p id={`delete-${id}-desc`} className="mt-1 text-sm leading-relaxed text-muted">
          The message from {name} will be removed for good. This cannot be undone. Archive it instead to keep a copy.
        </p>
      </div>
      <div className="flex flex-wrap gap-2">
        <button
          ref={cancelRef}
          type="button"
          onClick={cancel}
          disabled={busy}
          className="inline-flex min-h-11 items-center justify-center rounded-full border border-fg/15 px-5 text-sm font-semibold text-fg/90 transition-colors duration-200 hover:border-accent hover:text-accent focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent disabled:opacity-50"
        >
          Cancel
        </button>
        <button
          type="button"
          onClick={remove}
          disabled={busy}
          className="inline-flex min-h-11 items-center justify-center rounded-full border border-[#ff7a6b] bg-[#ff7a6b] px-5 text-sm font-semibold text-bg transition-opacity duration-200 hover:opacity-90 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#ff7a6b] disabled:cursor-not-allowed disabled:opacity-60"
        >
          {busy ? "Deleting…" : "Delete permanently"}
        </button>
      </div>
      {error && (
        <p role="alert" className="text-xs text-[#ff7a6b]">
          {error}
        </p>
      )}
    </div>
  );
}
