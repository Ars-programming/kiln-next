import type { NextRequest } from "next/server";
import { proxy } from "@/lib/admin/server";

export const dynamic = "force-dynamic";

// GET /api/admin/session -> { data: { admin, expires_at } } or 401
export function GET(req: NextRequest) {
  return proxy(req, "/admin/session");
}
