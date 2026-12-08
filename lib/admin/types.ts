// Shapes returned by the KILN Rails admin API (see kiln-backend/README.md).

export type AdminUser = { id: number; email: string; name: string; role: "admin" | "owner" };

export const INQUIRY_STATUSES = ["pending", "read", "archived"] as const;
export type InquiryStatus = (typeof INQUIRY_STATUSES)[number];
export const STATUS_FILTERS = ["all", ...INQUIRY_STATUSES] as const;
export type StatusFilter = (typeof STATUS_FILTERS)[number];

export type Inquiry = {
  id: number;
  name: string;
  email: string;
  phone: string | null;
  company: string | null;
  service: string | null;
  budget: string | null;
  message: string;
  status: InquiryStatus;
  read_at: string | null;
  archived_at: string | null;
  created_at: string;
  updated_at: string;
};

export type PageMeta = { page: number; per_page: number; total_count: number; total_pages: number };

export type Stats = {
  total: number;
  pending: number;
  read: number;
  archived: number;
  today: number;
  last_7_days: number;
  latest: Inquiry[];
};

export type ApiError = { error: { code: string; message: string; details?: Record<string, string[]> } };

export function isInquiryStatus(v: unknown): v is InquiryStatus {
  return typeof v === "string" && (INQUIRY_STATUSES as readonly string[]).includes(v);
}
