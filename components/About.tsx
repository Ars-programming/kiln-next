import { PRINCIPLES } from "@/lib/data";
import Container from "./Container";
import Reveal from "./Reveal";
import SectionHeading from "./SectionHeading";

export default function About() {
  return (
    <section id="about" className="scroll-mt-20 pb-28 md:pb-40">
      <Container className="grid items-center gap-14 lg:grid-cols-2 lg:gap-24">
        <Reveal>
          <SectionHeading eyebrow="About">Independent by design.</SectionHeading>
          <p className="mt-8 text-lg leading-relaxed text-muted">
            KILN is an independent digital studio working across brand identity, web design, development and digital product
            design. Each project receives the same care, from first idea to final detail.
          </p>
          <p className="mt-5 text-lg leading-relaxed text-muted">
            Strategy, typography, motion and performance are treated as one discipline, because a website should look
            exceptional and feel effortless to use.
          </p>
        </Reveal>

        <ul className="grid grid-cols-2 gap-4">
          {PRINCIPLES.map((p, i) => (
            <li key={p.title}>
              <Reveal delay={i * 100} className="h-full">
                <div className="flex h-full min-h-[190px] flex-col justify-between rounded-3xl border border-line bg-surface p-6 transition-all duration-500 hover:-translate-y-1.5 hover:border-accent/70">
                  <span aria-hidden className="h-2.5 w-2.5 rounded-full bg-accent" />
                  <div>
                    <h3 className="font-display text-xl font-semibold tracking-tight">{p.title}</h3>
                    <p className="mt-2 text-sm leading-relaxed text-muted">{p.desc}</p>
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
