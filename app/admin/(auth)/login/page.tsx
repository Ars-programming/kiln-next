import type { Metadata } from "next";
import Link from "next/link";
import Logo from "@/components/Logo";
import LoginForm from "@/components/admin/LoginForm";

export const metadata: Metadata = { title: "Log in" };
export const dynamic = "force-dynamic";

type Props = { searchParams: Promise<{ expired?: string }> };

export default async function LoginPage({ searchParams }: Props) {
  const { expired } = await searchParams;
  return (
    <main className="relative isolate flex min-h-screen items-center justify-center px-5 py-16">
      <div aria-hidden className="grid-bg absolute inset-0 -z-10" />
      <div className="w-full max-w-md">
        <Link href="/" className="mb-10 inline-flex rounded-md focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-accent">
          <Logo />
        </Link>
        <div className="rounded-[28px] border border-line bg-surface p-6 sm:p-9">
          <p className="eyebrow mb-3">Studio admin</p>
          <h1 className="mb-8 font-display text-3xl font-semibold tracking-tight">Log in</h1>
          <LoginForm expired={expired === "1"} />
        </div>
        <p className="mt-6 text-center text-xs text-muted">Restricted area. Access is for KILN staff only.</p>
      </div>
    </main>
  );
}
