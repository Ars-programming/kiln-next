"use client";

import { useRouter } from "next/navigation";
import { useEffect, useId, useRef, useState, useTransition } from "react";
import { inquiriesHref } from "@/lib/admin/query";
import type { StatusFilter } from "@/lib/admin/types";

const DEBOUNCE_MS = 350;

/** Debounced search: updates the URL (?q=) so the list is rendered on the server. */
export default function SearchBox({ initial, status }: { initial: string; status: StatusFilter | null }) {
  const id = useId();
  const router = useRouter();
  const [value, setValue] = useState(initial);
  const [pending, startTransition] = useTransition();
  const timer = useRef<number | null>(null);

  useEffect(() => () => {
    if (timer.current) window.clearTimeout(timer.current);
  }, []);

  const go = (q: string) => startTransition(() => router.replace(inquiriesHref({ q: q.trim(), status })));

  const onChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const next = e.target.value;
    setValue(next);
    if (timer.current) window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => go(next), DEBOUNCE_MS);
  };

  return (
    <form
      role="search"
      onSubmit={(e) => {
        e.preventDefault();
        if (timer.current) window.clearTimeout(timer.current);
        go(value);
      }}
      className="relative w-full sm:max-w-sm"
    >
      <label htmlFor={id} className="sr-only">
        Search inquiries
      </label>
      <input
        id={id}
        type="search"
        value={value}
        onChange={onChange}
        maxLength={100}
        placeholder="Search name, email, company, message"
        autoComplete="off"
        className="min-h-11 w-full rounded-full border border-fg/15 bg-bg px-5 pr-10 text-sm text-fg placeholder:text-muted/60 transition-colors duration-200 focus:border-accent focus:outline-none"
      />
      {pending && (
        <span aria-hidden className="absolute right-4 top-1/2 h-3 w-3 -translate-y-1/2 animate-spin rounded-full border-2 border-accent border-t-transparent" />
      )}
    </form>
  );
}
