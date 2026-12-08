"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import Container from "@/components/Container";
import Logo from "@/components/Logo";

const NAV = [
  { href: "/admin", label: "Overview" },
  { href: "/admin/inquiries", label: "Inquiries" },
];

export default function AdminHeader({ adminName }: { adminName: string }) {
  const pathname = usePathname();
  const [leaving, setLeaving] = useState(false);

  const logout = async () => {
    if (leaving) return;
    setLeaving(true);
    try {
      await fetch("/api/admin/logout", { method: "POST", credentials: "same-origin" });
    } catch {
      // The cookie is cleared by the server; if the request failed we still leave the panel.
    }
    window.location.assign("/admin/login");
  };

  return (
    <header className="sticky top-0 z-40 border-b border-line bg-bg/85 backdrop-blur-md">
      <Container className="flex min-h-16 flex-wrap items-center justify-between gap-x-6 gap-y-2 py-3">
        <div className="flex items-center gap-6">
          <Link href="/admin" className="flex items-center gap-3 rounded-md focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-accent">
            <Logo className="text-xl" />
            <span className="eyebrow !text-muted">Admin</span>
          </Link>
          <nav aria-label="Admin" className="flex items-center gap-1">
            {NAV.map((item) => {
              const active = item.href === "/admin" ? pathname === "/admin" : pathname.startsWith(item.href);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  aria-current={active ? "page" : undefined}
                  className={`rounded-full px-3.5 py-2 text-sm font-semibold transition-colors duration-200 focus-visible:outline focus-visible:outline-2 focus-visible:outline-accent ${
                    active ? "bg-fg/10 text-fg" : "text-muted hover:text-fg"
                  }`}
                >
                  {item.label}
                </Link>
              );
            })}
          </nav>
        </div>
        <div className="flex items-center gap-4">
          <span className="hidden text-sm text-muted sm:inline">{adminName}</span>
          <button
            type="button"
            onClick={logout}
            disabled={leaving}
            className="min-h-10 rounded-full border border-fg/20 px-4 text-sm font-semibold text-fg transition-colors duration-200 hover:border-accent hover:text-accent focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent disabled:opacity-60"
          >
            {leaving ? "Logging out…" : "Log out"}
          </button>
        </div>
      </Container>
    </header>
  );
}
