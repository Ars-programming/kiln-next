"use client";

import { forwardRef, useEffect, useImperativeHandle, useRef, useState } from "react";
import {
  LOAD_TIMEOUT_MS,
  TURNSTILE_ACTION,
  loadTurnstile,
  securityCheckFailed,
  statusAfterLoadTimeout,
  widgetSize,
  type TurnstileApi,
  type TurnstileStatus,
} from "@/lib/turnstile";

export type { TurnstileStatus };

export type TurnstileHandle = {
  /** Clears the current token and asks Cloudflare for a fresh challenge. */
  reset: () => void;
};

type Props = {
  siteKey: string;
  /** Called with a token when the check succeeds, and with null when it expires or fails. */
  onToken: (token: string | null) => void;
  onStatus?: (status: TurnstileStatus) => void;
  describedBy?: string;
};

const TurnstileWidget = forwardRef<TurnstileHandle, Props>(function TurnstileWidget(
  { siteKey, onToken, onStatus, describedBy },
  ref,
) {
  const container = useRef<HTMLDivElement>(null);
  const api = useRef<TurnstileApi | null>(null);
  const widgetId = useRef<string | null>(null);
  // Latest callbacks without re-rendering the widget when the parent re-renders.
  const handlers = useRef({ onToken, onStatus });
  handlers.current = { onToken, onStatus };
  const [status, setStatus] = useState<TurnstileStatus>("loading");
  const statusRef = useRef<TurnstileStatus>("loading");
  const report = (next: TurnstileStatus) => {
    statusRef.current = next;
    setStatus(next);
    handlers.current.onStatus?.(next);
  };

  useImperativeHandle(ref, () => ({
    reset() {
      handlers.current.onToken(null);
      if (api.current && widgetId.current) api.current.reset(widgetId.current);
    },
  }));

  useEffect(() => {
    let cancelled = false;
    report("loading");
    // Never leave an empty box: if nothing has rendered in time, show the fallback.
    const loadTimer = window.setTimeout(() => {
      if (!cancelled && statusRef.current === "loading") report(statusAfterLoadTimeout("loading"));
    }, LOAD_TIMEOUT_MS);

    loadTurnstile()
      .then((turnstile) => {
        const el = container.current;
        if (cancelled || !el) return;
        api.current = turnstile;
        widgetId.current =
          turnstile.render(el, {
            sitekey: siteKey,
            action: TURNSTILE_ACTION,
            theme: "dark",
            size: widgetSize(el.clientWidth),
            appearance: "always",
            "refresh-expired": "auto",
            callback: (token) => {
              handlers.current.onToken(token);
              report("ready");
            },
            "expired-callback": () => handlers.current.onToken(null),
            "timeout-callback": () => handlers.current.onToken(null),
            // Cloudflare keeps retrying after an error; a later success switches back to "ready".
            "error-callback": () => {
              handlers.current.onToken(null);
              report("error");
            },
            "unsupported-callback": () => {
              handlers.current.onToken(null);
              report("unavailable");
            },
            "before-interactive-callback": () => report("interactive"),
          }) ?? null;
      })
      .catch(() => {
        if (!cancelled) report("unavailable");
      });

    return () => {
      cancelled = true;
      window.clearTimeout(loadTimer);
      if (api.current && widgetId.current) api.current.remove(widgetId.current);
      widgetId.current = null;
    };
  }, [siteKey]);

  // Keep the widget's height while it works; collapse the box when it failed so the
  // fallback message below is not separated by an empty area.
  return (
    <div
      ref={container}
      aria-describedby={describedBy}
      className={securityCheckFailed(status) ? "w-full" : "min-h-[65px] w-full"}
    />
  );
});

export default TurnstileWidget;
