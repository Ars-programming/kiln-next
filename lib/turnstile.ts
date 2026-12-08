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
