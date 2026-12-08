"use client";

import { useEffect, useId, useRef, useState } from "react";
import { submitInquiry, type InquiryResult } from "@/lib/api";
import { PROJECT_TYPES, SITE } from "@/lib/data";
import { missingTokenMessage, securityCheckFailed } from "@/lib/turnstile";
import Button from "./Button";
import Container from "./Container";
import Reveal from "./Reveal";
import TurnstileWidget, { type TurnstileHandle, type TurnstileStatus } from "./TurnstileWidget";

type Values = { name: string; email: string; company: string; message: string };
type Errors = Partial<Record<keyof Values, string>>;

const REQUEST_TIMEOUT_MS = 15_000;

function validate(v: Values): Errors {
  const e: Errors = {};
  if (v.name.trim().length < 2) e.name = "Please enter your name.";
  if (!/^[^@\s]+@[^@\s]+\.[^@\s]{2,}$/.test(v.email.trim())) e.email = "Please enter a valid email address.";
  if (v.company.trim().length > 150) e.company = "Please keep the company name under 150 characters.";
  if (v.message.trim().length < 10) e.message = "Please add a little more detail (at least 10 characters).";
  return e;
}

function generalError(result: Exclude<InquiryResult, { ok: true }>): string {
  switch (result.kind) {
    case "rate_limited":
      return "You have sent several messages in a short time. Please wait a few minutes and try again.";
    case "network":
      return "We couldn’t reach the server. Please check your connection and try again.";
    case "timeout":
      return "The request took too long. Please try again.";
    case "validation":
      return "Please check the highlighted fields.";
    case "verification":
      return "We couldn’t confirm the security check. Please complete it again and resend.";
    case "verification_unavailable":
      return `The security check is temporarily unavailable. Please try again in a moment or write to ${SITE.email}.`;
    default:
      return `Something went wrong on our side. Please try again later or write to ${SITE.email}.`;
  }
}

const field =
  "w-full rounded-xl border bg-bg px-4 text-base text-fg placeholder:text-muted/75 transition-colors duration-200 focus:border-accent focus:outline-none";

const EMPTY: Values = { name: "", email: "", company: "", message: "" };

type Props = {
  /** Public Cloudflare Turnstile site key; when absent the security check is not shown. */
  turnstileSiteKey?: string;
};

export default function Contact({ turnstileSiteKey }: Props) {
  const uid = useId();
  const [values, setValues] = useState<Values>(EMPTY);
  const [type, setType] = useState<string>(PROJECT_TYPES[0]);
  const [errors, setErrors] = useState<Errors>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState(false);
  const inFlight = useRef(false);
  const startedAt = useRef<number | null>(null);
  const honeypot = useRef<HTMLInputElement>(null);
  const turnstile = useRef<TurnstileHandle>(null);
  const [turnstileToken, setTurnstileToken] = useState<string | null>(null);
  const [turnstileStatus, setTurnstileStatus] = useState<TurnstileStatus>("loading");
  // True while the only problem shown is "complete the security check": a new token clears it.
  const awaitingCheck = useRef(false);

  // Moves keyboard and screen-reader focus to the first field that needs fixing.
  const focusFirstError = (er: Errors) => {
    const first = (Object.keys(EMPTY) as (keyof Values)[]).find((k) => er[k]);
    if (first) document.getElementById(`${uid}-${first === "message" ? "msg" : first}`)?.focus();
  };

  // Remember when the form was first shown (client only), for spam timing.
  useEffect(() => {
    if (!done && startedAt.current === null) startedAt.current = Date.now();
  }, [done]);

  const change =
    (k: keyof Values) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
      setValues((v) => ({ ...v, [k]: e.target.value }));
      if (errors[k]) setErrors((er) => ({ ...er, [k]: undefined }));
    };

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (inFlight.current) return;

    const er = validate(values);
    setErrors(er);
    setFormError(null);
    awaitingCheck.current = false;
    if (Object.keys(er).length) {
      focusFirstError(er);
      return;
    }

    if (turnstileSiteKey && !turnstileToken) {
      // Cleared automatically if the check later succeeds (Cloudflare retries after errors).
      awaitingCheck.current = true;
      setFormError(missingTokenMessage(turnstileStatus, SITE.email));
      return;
    }

    inFlight.current = true;
    setBusy(true);
    const controller = new AbortController();
    const timer = window.setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);

    try {
      const result = await submitInquiry(
        {
          name: values.name.trim(),
          email: values.email.trim(),
          company: values.company.trim() || undefined,
          service: type,
          message: values.message.trim(),
          website: honeypot.current?.value ?? "",
          started_at: startedAt.current ?? undefined,
          turnstile_token: turnstileToken ?? undefined,
        },
        controller.signal,
      );

      if (result.ok) {
        setDone(true);
        return;
      }

      if (result.kind === "validation") {
        const serverErrors: Errors = {};
        (Object.keys(EMPTY) as (keyof Values)[]).forEach((k) => {
          const msgs = result.fields[k];
          if (msgs?.length) serverErrors[k] = msgs[0];
        });
        setErrors(serverErrors);
        focusFirstError(serverErrors);
        const unmapped = Object.keys(result.fields).some((k) => !(k in EMPTY));
        if (unmapped || !Object.keys(serverErrors).length) setFormError(generalError(result));
      } else {
        setFormError(generalError(result));
      }
      // A Turnstile token is single-use: ask for a fresh one unless the request was
      // stopped before verification (field errors or rate limit).
      if (result.kind !== "validation" && result.kind !== "rate_limited") turnstile.current?.reset();
    } finally {
      window.clearTimeout(timer);
      inFlight.current = false;
      setBusy(false);
    }
  };

  const reset = () => {
    setDone(false);
    setValues(EMPTY);
    setErrors({});
    setFormError(null);
    setTurnstileToken(null);
    startedAt.current = null;
  };

  const Err = ({ id, text }: { id: string; text?: string }) => (
    <p id={id} role={text ? "alert" : undefined} className="min-h-5 text-[13px] text-[#ff7a6b]">
      {text ?? ""}
    </p>
  );

  return (
    <section id="contact" className="scroll-mt-20 py-28 md:py-40">
      <Container className="grid gap-14 lg:grid-cols-[1fr_1.1fr] lg:gap-24">
        <Reveal>
          <p className="eyebrow">Contact</p>
          <h2 className="mt-4 font-display text-[clamp(2.5rem,6vw,4.75rem)] font-semibold leading-[1] tracking-[-0.04em]">
            Let’s start with a <span className="italic text-accent">conversation.</span>
          </h2>
          <p className="mt-7 max-w-md text-lg leading-relaxed text-muted">
            Share a few details about your project: goals, timing, ideas. Every inquiry receives a personal reply.
          </p>
          <a
            href={`mailto:${SITE.email}`}
            className="mt-8 inline-block border-b border-accent pb-1 font-display text-2xl tracking-tight transition-colors hover:text-accent"
          >
            {SITE.email}
          </a>
        </Reveal>

        <Reveal delay={120}>
          <div className="rounded-[28px] border border-line bg-surface p-6 sm:p-9">
            {done ? (
              <div role="status" className="py-8 text-center">
                <div className="mx-auto mb-6 flex h-16 w-16 items-center justify-center rounded-full bg-accent text-3xl text-bg" aria-hidden>
                  ✓
                </div>
                <h3 className="font-display text-3xl font-semibold tracking-tight">Message sent</h3>
                <p className="mx-auto mt-3 max-w-sm leading-relaxed text-muted">
                  Thanks, {values.name.trim().split(" ")[0]}. Your message is on its way, and we will reply personally
                  within two working days.
                </p>
                <Button variant="ghost" onClick={reset} className="mt-8">
                  Send another message
                </Button>
              </div>
            ) : (
              <form onSubmit={submit} noValidate aria-busy={busy} className="relative flex flex-col gap-1">
                {/* Honeypot: invisible to people, often filled in by bots. */}
                <div aria-hidden="true" style={{ position: "absolute", left: "-10000px", top: "auto", width: 1, height: 1, overflow: "hidden" }}>
                  <label htmlFor={`${uid}-website`}>Website</label>
                  <input id={`${uid}-website`} ref={honeypot} name="website" type="text" tabIndex={-1} autoComplete="off" defaultValue="" />
                </div>

                <label htmlFor={`${uid}-name`} className="mb-1.5 text-[13px] font-medium text-muted">Name</label>
                <input
                  id={`${uid}-name`}
                  value={values.name}
                  onChange={change("name")}
                  autoComplete="name"
                  placeholder="Your name"
                  maxLength={100}
                  aria-invalid={!!errors.name}
                  aria-describedby={`${uid}-name-err`}
                  className={`${field} min-h-[52px] ${errors.name ? "border-[#ff7a6b]" : "border-fg/15"}`}
                />
                <Err id={`${uid}-name-err`} text={errors.name} />

                <label htmlFor={`${uid}-email`} className="mb-1.5 text-[13px] font-medium text-muted">Email</label>
                <input
                  id={`${uid}-email`}
                  type="email"
                  value={values.email}
                  onChange={change("email")}
                  autoComplete="email"
                  placeholder="you@company.com"
                  maxLength={254}
                  aria-invalid={!!errors.email}
                  aria-describedby={`${uid}-email-err`}
                  className={`${field} min-h-[52px] ${errors.email ? "border-[#ff7a6b]" : "border-fg/15"}`}
                />
                <Err id={`${uid}-email-err`} text={errors.email} />

                <label htmlFor={`${uid}-company`} className="mb-1.5 text-[13px] font-medium text-muted">Company</label>
                <input
                  id={`${uid}-company`}
                  value={values.company}
                  onChange={change("company")}
                  autoComplete="organization"
                  placeholder="Company name (optional)"
                  maxLength={150}
                  aria-invalid={!!errors.company}
                  aria-describedby={`${uid}-company-err`}
                  className={`${field} min-h-[52px] ${errors.company ? "border-[#ff7a6b]" : "border-fg/15"}`}
                />
                <Err id={`${uid}-company-err`} text={errors.company} />

                <span id={`${uid}-type`} className="mb-2 text-[13px] font-medium text-muted">Project type</span>
                <div role="group" aria-labelledby={`${uid}-type`} className="mb-5 flex flex-wrap gap-2">
                  {PROJECT_TYPES.map((t) => (
                    <button
                      key={t}
                      type="button"
                      aria-pressed={type === t}
                      onClick={() => setType(t)}
                      className={`min-h-11 rounded-full border px-5 text-sm font-medium transition-all duration-200 ${
                        type === t
                          ? "border-accent bg-accent text-bg"
                          : "border-fg/15 text-muted hover:border-accent hover:text-accent"
                      }`}
                    >
                      {t}
                    </button>
                  ))}
                </div>

                <label htmlFor={`${uid}-msg`} className="mb-1.5 text-[13px] font-medium text-muted">Message</label>
                <textarea
                  id={`${uid}-msg`}
                  value={values.message}
                  onChange={change("message")}
                  placeholder="A few words about your project"
                  maxLength={5000}
                  aria-invalid={!!errors.message}
                  aria-describedby={`${uid}-msg-err`}
                  className={`${field} min-h-36 resize-y py-3.5 ${errors.message ? "border-[#ff7a6b]" : "border-fg/15"}`}
                />
                <Err id={`${uid}-msg-err`} text={errors.message} />

                {turnstileSiteKey && (
                  <div className="mb-4">
                    <span id={`${uid}-check`} className="mb-2 block text-[13px] font-medium text-muted">
                      Security check
                    </span>
                    <TurnstileWidget
                      ref={turnstile}
                      siteKey={turnstileSiteKey}
                      onToken={(t) => {
                        setTurnstileToken(t);
                        if (t && awaitingCheck.current) {
                          awaitingCheck.current = false;
                          setFormError(null);
                        }
                      }}
                      onStatus={setTurnstileStatus}
                      describedBy={`${uid}-check`}
                    />
                    {securityCheckFailed(turnstileStatus) && (
                      <p role="alert" className="text-[13px] leading-relaxed text-[#ff7a6b]">
                        The security check couldn’t load. Please check your connection or content blocker and
                        refresh the page, or write to us at{" "}
                        <a
                          href={`mailto:${SITE.email}`}
                          className="font-medium text-fg underline underline-offset-2 transition-colors hover:text-accent"
                        >
                          {SITE.email}
                        </a>
                        .
                      </p>
                    )}
                  </div>
                )}

                {formError && (
                  <p role="alert" className="text-[13px] text-[#ff7a6b]">
                    {formError}
                  </p>
                )}

                <Button type="submit" disabled={busy} className="mt-2 w-full">
                  {busy ? "Sending…" : "Send inquiry"}
                </Button>
              </form>
            )}
          </div>
        </Reveal>
      </Container>
    </section>
  );
}
