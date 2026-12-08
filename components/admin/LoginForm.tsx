"use client";

import { useId, useRef, useState } from "react";
import Button from "@/components/Button";

const field =
  "w-full rounded-xl border border-fg/15 bg-bg px-4 text-base text-fg placeholder:text-muted/60 transition-colors duration-200 focus:border-accent focus:outline-none min-h-[52px]";

export default function LoginForm({ expired }: { expired: boolean }) {
  const uid = useId();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const inFlight = useRef(false);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (inFlight.current) return;
    if (!email.trim() || !password) {
      setError("Please enter your email and password.");
      return;
    }
    inFlight.current = true;
    setBusy(true);
    setError(null);

    try {
      const res = await fetch("/api/admin/login", {
        method: "POST",
        headers: { "Content-Type": "application/json", Accept: "application/json" },
        body: JSON.stringify({ email: email.trim(), password }),
        credentials: "same-origin",
        cache: "no-store",
      });
      if (res.ok) {
        setPassword("");
        window.location.assign("/admin");
        return;
      }
      const body = (await res.json().catch(() => null)) as { error?: { message?: string } } | null;
      setError(body?.error?.message ?? "Login failed. Please try again.");
    } catch {
      setError("Network error. Check your connection and try again.");
    }
    setPassword("");
    inFlight.current = false;
    setBusy(false);
  };

  return (
    <form onSubmit={submit} noValidate aria-busy={busy} className="flex flex-col gap-1">
      {expired && !error && (
        <p role="status" className="mb-4 rounded-xl border border-fg/15 bg-fg/5 px-4 py-3 text-[13px] text-fg/85">
          Your session has ended. Please log in again.
        </p>
      )}

      <label htmlFor={`${uid}-email`} className="mb-1.5 text-[13px] font-medium text-muted">Email</label>
      <input
        id={`${uid}-email`}
        type="email"
        value={email}
        onChange={(e) => setEmail(e.target.value)}
        autoComplete="username"
        maxLength={254}
        required
        className={`${field} mb-4`}
      />

      <label htmlFor={`${uid}-password`} className="mb-1.5 text-[13px] font-medium text-muted">Password</label>
      <input
        id={`${uid}-password`}
        type="password"
        value={password}
        onChange={(e) => setPassword(e.target.value)}
        autoComplete="current-password"
        maxLength={200}
        required
        className={`${field} mb-4`}
      />

      {error && (
        <p role="alert" className="mb-2 text-[13px] text-[#ff7a6b]">
          {error}
        </p>
      )}

      <Button type="submit" disabled={busy} className="mt-2 w-full">
        {busy ? "Logging in…" : "Log in"}
      </Button>
    </form>
  );
}
