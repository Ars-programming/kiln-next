import { STATUS_FILTERS, type StatusFilter } from "./types";

export const PER_PAGE = 20;

export type InquiryQuery = { q: string; status: StatusFilter | null; page: number; perPage: number };

const clampInt = (value: string | null | undefined, min: number, max: number, fallback: number) => {
  const n = Number.parseInt(value ?? "", 10);
  return Number.isFinite(n) ? Math.min(Math.max(n, min), max) : fallback;
};

type Get = (key: string) => string | null | undefined;

/** Normalises list filters from a URL. Unknown status values are reported as invalid. */
export function parseInquiryQuery(get: Get): { ok: true; query: InquiryQuery } | { ok: false } {
  const rawStatus = get("status");
  let status: StatusFilter | null = null;
  if (rawStatus) {
    if (!(STATUS_FILTERS as readonly string[]).includes(rawStatus)) return { ok: false };
    status = rawStatus as StatusFilter;
  }
  return {
    ok: true,
    query: {
      q: (get("q") ?? "").trim().slice(0, 100),
      status,
      page: clampInt(get("page"), 1, 10_000, 1),
      perPage: clampInt(get("per_page"), 1, 100, PER_PAGE),
    },
  };
}

/** Query string for the Rails API (per_page included). */
export function railsQueryString(query: InquiryQuery): string {
  const p = new URLSearchParams();
  if (query.q) p.set("q", query.q);
  if (query.status) p.set("status", query.status);
  p.set("page", String(query.page));
  p.set("per_page", String(query.perPage));
  return p.toString();
}

/** Link to the admin inquiries page with the given filters (defaults omitted). */
export function inquiriesHref(query: Partial<Pick<InquiryQuery, "q" | "status" | "page">>): string {
  const p = new URLSearchParams();
  if (query.q) p.set("q", query.q);
  if (query.status) p.set("status", query.status);
  if (query.page && query.page > 1) p.set("page", String(query.page));
  const s = p.toString();
  return s ? `/admin/inquiries?${s}` : "/admin/inquiries";
}
