import type { Metadata } from "next";
import About from "@/components/About";
import Contact from "@/components/Contact";
import Footer from "@/components/Footer";
import Hero from "@/components/Hero";
import Navbar from "@/components/Navbar";
import Process from "@/components/Process";
import SelectedWork from "@/components/SelectedWork";
import Services from "@/components/Services";
import ServicesTicker from "@/components/ServicesTicker";

// Public Turnstile site key, validated by next.config.ts (lib/turnstile-config.ts) and built
// into this static page. Empty only in development without a key (check turned off).
const turnstileSiteKey = process.env.KILN_TURNSTILE_SITE_KEY || undefined;

export const metadata: Metadata = {
  alternates: { canonical: "/" },
};

export default function Home() {
  return (
    <>
      <a
        href="#main"
        className="sr-only z-[60] rounded-full bg-accent px-5 py-3 text-sm font-semibold text-bg focus:not-sr-only focus:fixed focus:left-4 focus:top-4"
      >
        Skip to content
      </a>
      <Navbar />
      <main id="main" tabIndex={-1} className="focus:outline-none">
        <Hero />
        <ServicesTicker />
        <SelectedWork />
        <Services />
        <About />
        <Process />
        <Contact turnstileSiteKey={turnstileSiteKey} />
      </main>
      <Footer />
    </>
  );
}
