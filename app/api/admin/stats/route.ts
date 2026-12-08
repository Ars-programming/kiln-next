import type { NextRequest } from "next/server";
import { proxy } from "@/lib/admin/server";

export const dynamic = "force-dynamic";

// GET /api/admin/stats
export function GET(req: NextRequest) {
  return proxy(req, "/admin/stats");
}
