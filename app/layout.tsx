import type { Metadata, Viewport } from "next";
import "@fontsource-variable/bricolage-grotesque";
import "@fontsource-variable/manrope";
import "./globals.css";
import { siteUrl } from "@/lib/site-url";

const description =
  "KILN is an independent digital studio for brand identity, web design, development and digital product design.";

// Absolute URLs (canonical, social previews) are built from SITE_URL (lib/site-url.ts).
export const metadata: Metadata = {
  metadataBase: new URL(siteUrl()),
  title: { default: "KILN — Independent Digital Studio", template: "%s — KILN" },
  description,
  applicationName: "KILN",
  authors: [{ name: "Arsen" }],
  creator: "Arsen",
  openGraph: {
    title: "KILN — Independent Digital Studio",
    description: "Brand identity, web design, development and digital product design.",
    type: "website",
    siteName: "KILN",
    locale: "en_US",
    url: "/",
  },
  twitter: {
    card: "summary_large_image",
    title: "KILN — Independent Digital Studio",
    description: "Brand identity, web design, development and digital product design.",
  },
};

export const viewport: Viewport = {
  themeColor: "#080808",
  colorScheme: "dark",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <head>
        <noscript>
          <style>{".reveal{opacity:1!important;transform:none!important}"}</style>
        </noscript>
      </head>
      <body>{children}</body>
    </html>
  );
}
