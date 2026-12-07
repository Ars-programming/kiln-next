import { NAV_LINKS, SITE } from "@/lib/data";
import Container from "./Container";
import Logo from "./Logo";

const link = "transition-colors duration-200 hover:text-accent";

export default function Footer() {
  return (
    <footer className="border-t border-line pb-10 pt-16">
      <Container>
        <div className="flex flex-wrap justify-between gap-12">
          <div className="max-w-xs">
            <Logo className="text-3xl" />
            <p className="mt-4 text-sm leading-relaxed text-muted">
              An independent digital studio for brand, web and product design.
            </p>
          </div>

          <div className="flex flex-wrap gap-16 text-sm">
            <nav aria-label="Footer" className="flex flex-col gap-3">
              <span className="text-fg/40">Navigate</span>
              {NAV_LINKS.map((l) => (
                <a key={l.href} href={l.href} className={link}>{l.label}</a>
              ))}
            </nav>
            <div className="flex flex-col gap-3">
              <span className="text-fg/40">Contact</span>
              <a href={`mailto:${SITE.email}`} className={link}>{SITE.email}</a>
              <a href="#contact" className={link}>Start a project</a>
              <a href="#top" className={`${link} inline-flex items-center gap-1.5`}>
                Back to top <span aria-hidden>↑</span>
              </a>
            </div>
          </div>
        </div>

        <div className="mt-16 flex flex-wrap justify-between gap-3 border-t border-line pt-6 text-[13px] text-fg/40">
          <span>© {SITE.year} KILN. All rights reserved.</span>
          <span>Portfolio projects shown are fictional concepts.</span>
        </div>
      </Container>
    </footer>
  );
}
