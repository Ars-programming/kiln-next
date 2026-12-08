// Client for the KILN Rails API. Only public values belong here: this runs in the browser.

// NEXT_PUBLIC_API_URL, validated by next.config.ts (lib/url-config.ts) and built into the
// page: a production build fails without it, so there is no fallback here.
const API_URL = process.env.KILN_PUBLIC_API_URL ?? "";

export type InquiryPayload = {
  name: string;
  email: string;
  company?: string;
  service?: string;
  message: string;
  /** Honeypot: always empty for real visitors. */
  website?: string;
  /** Milliseconds since epoch when the form was first shown. */
  started_at?: number;
  /** Cloudflare Turnstile token, verified by the backend (when Turnstile is configured). */
  turnstile_token?: string;
};

export type FieldErrors = Record<string, string[]>;

export type InquiryResult =
  | { ok: true }
  | { ok: false; kind: "validation"; fields: FieldErrors; message: string }
  | { ok: false; kind: "rate_limited"; retryAfter: number | null }
  | { ok: false; kind: "verification" }
  | { ok: false; kind: "verification_unavailable" }
  | { ok: false; kind: "network" }
  | { ok: false; kind: "timeout" }
  | { ok: false; kind: "server"; status: number };

type ApiError = { error?: { code?: string; message?: string; details?: FieldErrors } };

export async function submitInquiry(payload: InquiryPayload, signal?: AbortSignal): Promise<InquiryResult> {
  let res: Response;
  try {
    res = await fetch(`${API_URL}/api/v1/inquiries`, {
      method: "POST",
      headers: { Accept: "application/json", "Content-Type": "application/json" },
      body: JSON.stringify(payload),
      signal,
      cache: "no-store",
    });
  } catch (err) {
    if (err instanceof DOMException && err.name === "AbortError") return { ok: false, kind: "timeout" };
    if (process.env.NODE_ENV !== "production") {
      // Browsers report a CORS rejection exactly like a network failure, so give developers a hint.
      console.warn(
        `[KILN] Could not reach the API at ${API_URL || "(same origin)"}. Is the Rails server running, ` +
          `and does its CORS_ALLOWED_ORIGINS allow ${typeof window === "undefined" ? "this site" : window.location.origin}?`,
      );
    }
    return { ok: false, kind: "network" };
  }

  if (res.status === 201) return { ok: true };

  if (res.status === 429) {
    const retry = Number(res.headers.get("Retry-After"));
    return { ok: false, kind: "rate_limited", retryAfter: Number.isFinite(retry) && retry > 0 ? retry : null };
  }

  if (res.status === 422 || res.status === 503) {
    const body = (await res.json().catch(() => ({}))) as ApiError;
    if (body.error?.code === "verification_failed") return { ok: false, kind: "verification" };
    if (body.error?.code === "verification_unavailable") return { ok: false, kind: "verification_unavailable" };
    if (res.status === 503) return { ok: false, kind: "server", status: 503 };
    return {
      ok: false,
      kind: "validation",
      fields: body.error?.details ?? {},
      message: body.error?.message ?? "Some fields are invalid.",
    };
  }

  return { ok: false, kind: "server", status: res.status };
}
