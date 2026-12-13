import type { NextRequest } from "next/server";
import { forbidden, isSameOrigin, jsonError, proxy } from "@/lib/admin/server";
import { isInquiryStatus } from "@/lib/admin/types";

export const dynamic = "force-dynamic";

type Ctx = { params: Promise<{ id: string }> };

const parseId = (raw: string) => (/^[1-9][0-9]{0,17}$/.test(raw) ? raw : null);

// GET /api/admin/inquiries/:id
export async function GET(req: NextRequest, { params }: Ctx) {
  const id = parseId((await params).id);
  if (!id) return jsonError(404, "not_found", "The requested resource was not found.");
  return proxy(req, `/admin/inquiries/${id}`);
}

// PATCH /api/admin/inquiries/:id  { status: "pending" | "read" | "archived" }
export async function PATCH(req: NextRequest, { params }: Ctx) {
  if (!isSameOrigin(req)) return forbidden();
  const id = parseId((await params).id);
  if (!id) return jsonError(404, "not_found", "The requested resource was not found.");

  const body = (await req.json().catch(() => null)) as { status?: unknown } | null;
  if (!isInquiryStatus(body?.status)) {
    return jsonError(422, "validation_failed", "Invalid status.", { details: { status: ["must be pending, read or archived"] } });
  }
  return proxy(req, `/admin/inquiries/${id}`, { method: "PATCH", body: { status: body.status } });
}

// DELETE /api/admin/inquiries/:id  (permanent; the detail page asks for confirmation first)
export async function DELETE(req: NextRequest, { params }: Ctx) {
  if (!isSameOrigin(req)) return forbidden();
  const id = parseId((await params).id);
  if (!id) return jsonError(404, "not_found", "The requested resource was not found.");
  return proxy(req, `/admin/inquiries/${id}`, { method: "DELETE" });
}
