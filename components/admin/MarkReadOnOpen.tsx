"use client";

import { useRouter } from "next/navigation";
import { useEffect, useRef } from "react";
import { markReadIfUnread } from "@/lib/admin/auto-read";
import { adminFetch } from "@/lib/admin/client";

/**
 * Marks an unread inquiry as read when its page is opened. Runs once per visit: a refresh
 * after "Mark unread" keeps this component mounted, so the inquiry stays unread.
 */
export default function MarkReadOnOpen({ id, status }: { id: number; status: string }) {
  const router = useRouter();
  const done = useRef(false);

  useEffect(() => {
    if (done.current) return;
    done.current = true;
    markReadIfUnread(status, async () => {
      const result = await adminFetch(`/api/admin/inquiries/${id}`, { method: "PATCH", body: { status: "read" } });
      return result.ok;
    }).then((marked) => {
      if (marked) router.refresh();
    });
    // Only the first render of this visit counts; later status changes come from the buttons.
  }, []);

  return null;
}
