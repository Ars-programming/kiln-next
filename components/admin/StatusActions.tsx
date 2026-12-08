"use client";

import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { adminFetch } from "@/lib/admin/client";
import type { Inquiry, InquiryStatus } from "@/lib/admin/types";
import StatusBadge from "./StatusBadge";

type Action = { to: InquiryStatus; label: string };

function actionsFor(status: InquiryStatus): Action[] {
  switch (status) {
    case "pending":
      return [{ to: "read", label: "Mark read" }, { to: "archived", label: "Archive" }];
    case "read":
      return [{ to: "pending", label: "Mark unread" }, { to: "archived", label: "Archive" }];
    case "archived":
      return [{ to: "pending", label: "Restore" }];
  }
}

type Props = { id: number; status: InquiryStatus; name: string; showBadge?: boolean; size?: "sm" | "md" };

/** Status buttons with optimistic updates: the badge changes at once and rolls back on failure. */
export default function StatusActions({ id, status, name, showBadge = false, size = "sm" }: Props) {
  const router = useRouter();
  const [current, setCurrent] = useState<InquiryStatus>(status);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const inFlight = useRef(false);

  // Follow fresh server data after router.refresh().
  useEffect(() => setCurrent(status), [status]);

  const change = async (to: InquiryStatus) => {
    if (inFlight.current) return;
    inFlight.current = true;
    const previous = current;
    setCurrent(to);
    setBusy(true);
    setError(null);

    const result = await adminFetch<Inquiry>(`/api/admin/inquiries/${id}`, { method: "PATCH", body: { status: to } });
    if (result.ok) {
      setCurrent(result.data.status);
      router.refresh();
    } else {
      setCurrent(previous);
      setError(result.message);
    }
    inFlight.current = false;
    setBusy(false);
  };

  const btn =
    size === "md"
      ? "min-h-11 px-5 text-sm"
      : "min-h-9 px-3.5 text-xs";

  return (
    <div className="flex flex-col items-start gap-2">
      <div className="flex flex-wrap items-center gap-2" aria-busy={busy}>
        {showBadge && <StatusBadge status={current} />}
        {actionsFor(current).map((a) => (
          <button
            key={a.to}
            type="button"
            onClick={() => change(a.to)}
            disabled={busy}
            aria-label={`${a.label}: inquiry from ${name}`}
            className={`${btn} inline-flex items-center justify-center rounded-full border border-fg/15 font-semibold text-fg/90 transition-colors duration-200 hover:border-accent hover:text-accent focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent disabled:cursor-not-allowed disabled:opacity-50`}
          >
            {a.label}
          </button>
        ))}
      </div>
      {error && (
        <p role="alert" className="text-xs text-[#ff7a6b]">
          {error}
        </p>
      )}
    </div>
  );
}
