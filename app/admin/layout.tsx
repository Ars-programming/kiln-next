import type { Metadata } from "next";

export const metadata: Metadata = {
  title: { default: "Admin — KILN", template: "%s — KILN Admin" },
  robots: { index: false, follow: false, nocache: true, googleBot: { index: false, follow: false } },
};

export default function AdminRootLayout({ children }: { children: React.ReactNode }) {
  return <div className="min-h-screen bg-bg text-fg">{children}</div>;
}
