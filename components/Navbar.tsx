"use client";

import { Fragment, useEffect, useState } from "react";
import { NAV_LINKS } from "@/lib/data";
import Button from "./Button";
import Container from "./Container";
import Logo from "./Logo";

export default function Navbar() {
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    document.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
    };
  }, [open]);

  const close = () => setOpen(false);

  return (
    <header
      className={`fixed inset-x-0 top-0 z-50 transition-colors duration-300 ${
        scrolled || open ? "border-b border-line bg-bg/85 backdrop-blur-xl" : "border-b border-transparent"
      }`}
    >
      <Container className="flex h-[72px] items-center justify-between">
        <a href="#top" aria-label="KILN, back to top" onClick={close}>
          <Logo />
        </a>

        <nav aria-label="Primary" className="hidden items-center gap-10 md:flex">
          {NAV_LINKS.map((l) => (
            <a
              key={l.href}
              href={l.href}
              className="relative py-3 text-sm font-medium text-muted transition-colors duration-200 hover:text-fg after:absolute after:bottom-1.5 after:left-0 after:h-px after:w-0 after:bg-accent after:transition-all after:duration-300 hover:after:w-full"
            >
              {l.label}
            </a>
          ))}
        </nav>

        <Button href="#contact" className="hidden !min-h-11 !px-5 !text-sm md:inline-flex">
          Start a project
        </Button>

        <button
          type="button"
          onClick={() => setOpen((o) => !o)}
          aria-expanded={open}
          aria-controls="mobile-menu"
          aria-label={open ? "Close menu" : "Open menu"}
          className="relative flex h-11 w-11 items-center justify-center rounded-full border border-fg/15 md:hidden"
        >
          <span className="sr-only">Menu</span>
          <span aria-hidden className={`absolute h-px w-4 bg-fg transition-transform duration-300 ${open ? "rotate-45" : "-translate-y-1"}`} />
          <span aria-hidden className={`absolute h-px w-4 bg-fg transition-transform duration-300 ${open ? "-rotate-45" : "translate-y-1"}`} />
        </button>
      </Container>

      <div
        id="mobile-menu"
        className={`md:hidden ${open ? "block" : "hidden"}`}
      >
        <Container className="flex h-[calc(100dvh-72px)] flex-col justify-between pb-10 pt-6">
          <nav aria-label="Mobile" className="flex flex-col">
            {NAV_LINKS.map((l, i) => (
              <Fragment key={l.href}>
                <a
                  href={l.href}
                  onClick={close}
                  className="flex items-baseline justify-between border-b border-line py-5 font-display text-4xl font-semibold tracking-tight"
                >
                  {l.label}
                  <span className="font-sans text-xs text-muted">0{i + 1}</span>
                </a>
              </Fragment>
            ))}
          </nav>
          <Button href="#contact" onClick={close} className="w-full">
            Start a project
          </Button>
        </Container>
      </div>
    </header>
  );
}
