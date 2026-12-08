"use client";

import type { ApiError } from "./types";

export const EXPIRED_URL = "/admin/login?expired=1";

export type ClientResult<T> = { ok: true; data: T } | { ok: false; message: string };

/**
 * Browser-side calls to this app's own /api/admin route handlers (same origin; the httpOnly
 * session cookie is sent automatically). A 401 sends the admin back to the login page.
 */
export async function adminFetch<T>(path: string, init: { method?: string; body?: unknown } = {}): Promise<ClientResult<T>> {
  let res: Response;
  try {
    res = await fetch(path, {
      method: init.method ?? "GET",
      headers: init.body === undefined ? { Accept: "application/json" } : { Accept: "application/json", "Content-Type": "application/json" },
      body: init.body === undefined ? undefined : JSON.stringify(init.body),
      credentials: "same-origin",
      cache: "no-store",
    });
  } catch {
    return { ok: false, message: "Network error. Check your connection and try again." };
  }

  if (res.status === 401) {
    window.location.assign(EXPIRED_URL);
    return { ok: false, message: "Your session has expired." };
  }
  if (res.status === 204) return { ok: true, data: null as T };

  const body = (await res.json().catch(() => null)) as ({ data: T } & Partial<ApiError>) | null;
  if (res.ok && body && "data" in body) return { ok: true, data: body.data };
  return { ok: false, message: body?.error?.message ?? "Something went wrong. Please try again." };
}
