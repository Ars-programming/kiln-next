import type { Metadata } from "next";
import Link from "next/link";
import Button from "@/components/Button";
import Logo from "@/components/Logo";

export const metadata: Metadata = { title: "Page not found", robots: { index: false } };

// Shown for every unknown URL (Next.js serves it with status 404).
export default function NotFound() {
  return (
    <main className="relative isolate flex min-h-screen flex-col overflow-hidden px-5 py-8 sm:px-8">
      <div
        aria-hidden
        className="absolute inset-0 -z-10"
        style={{ background: "radial-gradient(55% 55% at 82% 8%, rgba(198,255,0,0.14), transparent 70%)" }}
      />
      <div aria-hidden className="grid-bg absolute inset-0 -z-10" />

      <div className="mx-auto w-full max-w-6xl">
        <Link href="/" aria-label="KILN home" className="inline-flex rounded-md focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-accent">
          <Logo />
        </Link>
      </div>

      <div className="mx-auto flex w-full max-w-6xl flex-1 flex-col justify-center py-16">
        <p className="eyebrow mb-6">Error 404</p>
        <h1 className="max-w-[14ch] animate-rise font-display text-[clamp(3rem,9vw,7.5rem)] font-semibold leading-[0.93] tracking-[-0.045em]">
          This page is <span className="italic text-accent">missing.</span>
        </h1>
        <p className="mt-8 max-w-xl text-lg leading-relaxed text-muted">
          The link may be old or mistyped. Everything KILN does is one click away on the home page.
        </p>
        <div className="mt-10 flex flex-wrap gap-3">
          <Button href="/">Back to home <span aria-hidden>→</span></Button>
          <Button href="/#contact" variant="ghost">Start a project</Button>
        </div>
      </div>
    </main>
  );
}
