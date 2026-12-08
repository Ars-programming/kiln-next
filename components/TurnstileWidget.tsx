"use client";

import { forwardRef, useEffect, useImperativeHandle, useRef } from "react";
import { TURNSTILE_ACTION, loadTurnstile, widgetSize, type TurnstileApi } from "@/lib/turnstile";

export type TurnstileStatus = "loading" | "ready" | "error" | "unavailable";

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

  useImperativeHandle(ref, () => ({
    reset() {
      handlers.current.onToken(null);
      if (api.current && widgetId.current) api.current.reset(widgetId.current);
    },
  }));

  useEffect(() => {
    let cancelled = false;
    handlers.current.onStatus?.("loading");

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
              handlers.current.onStatus?.("ready");
            },
            "expired-callback": () => handlers.current.onToken(null),
            "timeout-callback": () => handlers.current.onToken(null),
            "error-callback": () => {
              handlers.current.onToken(null);
              handlers.current.onStatus?.("error");
            },
          }) ?? null;
      })
      .catch(() => {
        if (!cancelled) handlers.current.onStatus?.("unavailable");
      });

    return () => {
      cancelled = true;
      if (api.current && widgetId.current) api.current.remove(widgetId.current);
      widgetId.current = null;
    };
  }, [siteKey]);

  return <div ref={container} aria-describedby={describedBy} className="min-h-[65px] w-full" />;
});

export default TurnstileWidget;
