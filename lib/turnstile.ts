// Cloudflare Turnstile (bot check on the contact form), explicit rendering:
// https://developers.cloudflare.com/turnstile/get-started/client-side-rendering/
// Only the public site key is used in the browser. The secret key lives in the
// Rails backend, which verifies every token with Cloudflare.

export const TURNSTILE_ORIGIN = "https://challenges.cloudflare.com";
export const TURNSTILE_SCRIPT_URL = `${TURNSTILE_ORIGIN}/turnstile/v0/api.js?render=explicit`;
/** Must match TurnstileVerifier::ACTION in the backend. */
export const TURNSTILE_ACTION = "contact";
/** The "flexible" widget needs at least 300px; narrower containers get "compact". */
export const FLEXIBLE_MIN_WIDTH = 300;

export type TurnstileSize = "flexible" | "compact";

/**
 * loading: script or widget not ready yet; interactive: Cloudflare shows a challenge;
 * ready: a token was issued; error: Cloudflare reported an error (it may retry);
 * unavailable: the script could not load, the browser is unsupported, or nothing
 * rendered within LOAD_TIMEOUT_MS.
 */
export type TurnstileStatus = "loading" | "interactive" | "ready" | "error" | "unavailable";

/** If Cloudflare has neither shown a challenge nor issued a token by then, treat it as unavailable. */
export const LOAD_TIMEOUT_MS = 20_000;

/** The widget cannot be used right now: show the email fallback instead of an empty area. */
export function securityCheckFailed(status: TurnstileStatus): boolean {
  return status === "error" || status === "unavailable";
}

/** Status after the load timeout: only a widget that is still loading counts as unavailable. */
export function statusAfterLoadTimeout(status: TurnstileStatus): TurnstileStatus {
  return status === "loading" ? "unavailable" : status;
}

/** Shown when Send is pressed without a token. */
export function missingTokenMessage(status: TurnstileStatus, email: string): string {
  return securityCheckFailed(status)
    ? `The form can’t be sent while the security check is unavailable. Please refresh the page or write to ${email}.`
    : "Please complete the security check above the button.";
}

export function widgetSize(containerWidth: number): TurnstileSize {
  return containerWidth >= FLEXIBLE_MIN_WIDTH ? "flexible" : "compact";
}

type RenderOptions = {
  sitekey: string;
  action: string;
  theme: "dark";
  size: TurnstileSize;
  appearance: "always";
  "refresh-expired": "auto";
  callback: (token: string) => void;
  "expired-callback": () => void;
  "timeout-callback": () => void;
  "error-callback": () => void;
  "unsupported-callback": () => void;
  "before-interactive-callback": () => void;
};

export type TurnstileApi = {
  render: (container: HTMLElement, options: RenderOptions) => string | undefined;
  reset: (widgetId: string) => void;
  remove: (widgetId: string) => void;
};

declare global {
  interface Window {
    turnstile?: TurnstileApi;
  }
}

let loading: Promise<TurnstileApi> | null = null;

/** Loads Cloudflare's script once per page; rejects if it cannot be loaded. */
export function loadTurnstile(): Promise<TurnstileApi> {
  if (typeof window === "undefined") return Promise.reject(new Error("no window"));
  if (window.turnstile) return Promise.resolve(window.turnstile);
  if (loading) return loading;

  loading = new Promise<TurnstileApi>((resolve, reject) => {
    const script = document.createElement("script");
    script.src = TURNSTILE_SCRIPT_URL;
    script.async = true;
    script.defer = true;
    script.onload = () => (window.turnstile ? resolve(window.turnstile) : reject(new Error("turnstile missing")));
    script.onerror = () => reject(new Error("turnstile script failed to load"));
    document.head.appendChild(script);
  }).catch((error) => {
    loading = null; // allow a retry on the next attempt
    throw error;
  });
  return loading;
}
