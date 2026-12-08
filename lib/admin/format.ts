import type { InquiryStatus } from "./types";

const dateTime = new Intl.DateTimeFormat("en-GB", { dateStyle: "medium", timeStyle: "short" });
const dateOnly = new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "short" });

export const formatDateTime = (iso: string | null) => (iso ? dateTime.format(new Date(iso)) : "—");
export const formatShortDate = (iso: string) => dateOnly.format(new Date(iso));

export const STATUS_LABEL: Record<InquiryStatus, string> = {
  pending: "Unread",
  read: "Read",
  archived: "Archived",
};
