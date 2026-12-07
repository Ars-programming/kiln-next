"use client";

import { useState } from "react";
import { PROJECTS } from "@/lib/data";
import Container from "./Container";
import ProjectCard from "./ProjectCard";
import Reveal from "./Reveal";
import SectionHeading from "./SectionHeading";

export default function SelectedWork() {
  const [openId, setOpenId] = useState<string | null>(null);

  return (
    <section id="work" className="scroll-mt-20 pb-16 pt-28 md:pt-40">
      <Container>
        <Reveal className="flex flex-wrap items-end justify-between gap-6">
          <SectionHeading eyebrow="Selected work">Concept work</SectionHeading>
          <p className="max-w-sm text-[15px] leading-relaxed text-muted">
            Three fictional concepts exploring how brand, web and product come together. Self-initiated, not client work.
          </p>
        </Reveal>

        <div className="mt-14 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {PROJECTS.map((p, i) => (
            <Reveal key={p.id} delay={i * 120}>
              <ProjectCard project={p} open={openId === p.id} onToggle={() => setOpenId(openId === p.id ? null : p.id)} />
            </Reveal>
          ))}
        </div>
      </Container>
    </section>
  );
}
