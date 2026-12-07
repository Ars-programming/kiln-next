import { STEPS } from "@/lib/data";
import Container from "./Container";
import Reveal from "./Reveal";
import SectionHeading from "./SectionHeading";

export default function Process() {
  return (
    <section id="process" className="scroll-mt-20 border-y border-line bg-surface/50 py-28 md:py-36">
      <Container>
        <Reveal>
          <SectionHeading eyebrow="Process">From first conversation to launch.</SectionHeading>
        </Reveal>

        <ol className="mt-16 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {STEPS.map((s, i) => (
            <li key={s.n}>
              <Reveal delay={i * 110} className="h-full">
                <div className="h-full rounded-3xl border border-line bg-bg p-7 transition-all duration-500 hover:-translate-y-1.5 hover:border-accent/70">
                  <span
                    aria-hidden
                    className="block font-display text-7xl font-bold leading-none tracking-tighter text-transparent"
                    style={{ WebkitTextStroke: "1px #C6FF00" }}
                  >
                    {s.n}
                  </span>
                  <h3 className="mt-8 font-display text-2xl font-semibold tracking-tight">{s.title}</h3>
                  <p className="mt-3 text-[15px] leading-relaxed text-muted">{s.desc}</p>
                </div>
              </Reveal>
            </li>
          ))}
        </ol>
      </Container>
    </section>
  );
}
