import { SERVICES } from "@/lib/data";
import Container from "./Container";
import Reveal from "./Reveal";
import SectionHeading from "./SectionHeading";

// Informational cards: no hover effects that suggest they are clickable. The one action
// in this section is the real link to the contact form below the grid.
export default function Services() {
  return (
    <section id="services" className="scroll-mt-20 py-28 md:py-40">
      <Container>
        <Reveal>
          <SectionHeading eyebrow="Services" className="max-w-3xl">
            Design and development, end to end.
          </SectionHeading>
        </Reveal>

        <ul className="mt-14 grid border-l border-t border-line sm:grid-cols-2 lg:grid-cols-3">
          {SERVICES.map((s, i) => (
            <li key={s.n} className="border-b border-r border-line">
              <Reveal delay={(i % 3) * 90} className="h-full">
                <article className="flex h-full flex-col p-7 sm:p-8">
                  <span className="font-display text-sm text-accent">{s.n}</span>
                  <h3 className="mt-10 font-display text-[1.6rem] font-semibold leading-tight tracking-tight sm:mt-12">
                    {s.title}
                  </h3>
                  <p className="mt-3 text-[15px] leading-relaxed text-muted">{s.desc}</p>
                  <ul aria-label={`${s.title} deliverables`} className="mt-auto flex flex-wrap gap-2 pt-8">
                    {s.deliverables.map((d) => (
                      <li key={d} className="rounded-full border border-line px-3 py-1 text-[13px] text-fg/70">
                        {d}
                      </li>
                    ))}
                  </ul>
                </article>
              </Reveal>
            </li>
          ))}
        </ul>

        <Reveal>
          <div className="mt-10 flex flex-wrap items-center justify-between gap-4">
            <p className="max-w-md text-[15px] leading-relaxed text-muted">
              Most projects combine several of these. Tell us what you need and we will shape the scope together.
            </p>
            <a
              href="#contact"
              className="group inline-flex min-h-11 items-center gap-2 rounded-full border border-line px-5 text-sm font-medium transition-colors duration-200 hover:border-accent hover:text-accent focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
            >
              Discuss your project
              <span aria-hidden className="transition-transform duration-200 group-hover:translate-x-0.5">→</span>
            </a>
          </div>
        </Reveal>
      </Container>
    </section>
  );
}
