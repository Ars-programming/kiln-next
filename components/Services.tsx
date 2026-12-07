import { SERVICES } from "@/lib/data";
import Container from "./Container";
import Reveal from "./Reveal";
import SectionHeading from "./SectionHeading";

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
                <div className="group relative flex h-full min-h-[280px] flex-col justify-between overflow-hidden p-8 transition-colors duration-500 hover:bg-surface">
                  <div className="flex items-start justify-between">
                    <span className="font-display text-sm text-accent">{s.n}</span>
                    <span
                      aria-hidden
                      className="text-2xl text-fg/25 transition-all duration-300 group-hover:-translate-y-1 group-hover:translate-x-1 group-hover:text-accent"
                    >
                      ↗
                    </span>
                  </div>
                  <div>
                    <h3 className="font-display text-[1.7rem] font-semibold tracking-tight">{s.title}</h3>
                    <p className="mt-3 text-[15px] leading-relaxed text-muted">{s.desc}</p>
                  </div>
                </div>
              </Reveal>
            </li>
          ))}
        </ul>
      </Container>
    </section>
  );
}
