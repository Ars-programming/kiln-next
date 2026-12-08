import { STATUS_LABEL } from "@/lib/admin/format";
import type { InquiryStatus } from "@/lib/admin/types";

const STYLES: Record<InquiryStatus, string> = {
  pending: "border-accent/40 bg-accent/10 text-accent",
  read: "border-fg/15 bg-fg/5 text-fg/80",
  archived: "border-line bg-transparent text-muted",
};

export default function StatusBadge({ status }: { status: InquiryStatus }) {
  return (
    <span className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-semibold ${STYLES[status]}`}>
      {status === "pending" && <span aria-hidden className="h-1.5 w-1.5 rounded-full bg-accent" />}
      {STATUS_LABEL[status]}
    </span>
  );
}
