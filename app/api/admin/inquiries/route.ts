import type { NextRequest } from "next/server";
import { parseInquiryQuery, railsQueryString } from "@/lib/admin/query";
import { jsonError, proxy } from "@/lib/admin/server";

export const dynamic = "force-dynamic";

// GET /api/admin/inquiries?q=&status=&page=&per_page=
export function GET(req: NextRequest) {
  const sp = req.nextUrl.searchParams;
  const parsed = parseInquiryQuery((k) => sp.get(k));
  if (!parsed.ok) return jsonError(422, "validation_failed", "Invalid status filter.");
  return proxy(req, `/admin/inquiries?${railsQueryString(parsed.query)}`);
}
