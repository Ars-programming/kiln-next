import type { Metadata, Viewport } from "next";
import "@fontsource-variable/bricolage-grotesque";
import "@fontsource-variable/manrope";
import "./globals.css";

export const metadata: Metadata = {
  title: "KILN — Independent Digital Studio",
  description:
    "KILN is an independent digital studio for brand identity, web design, development and digital product design.",
  openGraph: {
    title: "KILN — Independent Digital Studio",
    description: "Brand identity, web design, development and digital product design.",
    type: "website",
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
