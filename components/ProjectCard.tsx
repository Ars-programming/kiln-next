"use client";

import type { Project } from "@/lib/data";

type Props = { project: Project; open: boolean; onToggle: () => void };

export default function ProjectCard({ project: p, open, onToggle }: Props) {
  return (
    <article className="group overflow-hidden rounded-3xl border border-line bg-surface transition-all duration-500 hover:-translate-y-2 hover:border-accent/70">
      <button
        type="button"
        onClick={onToggle}
        aria-expanded={open}
        aria-label={`${p.title}, fictional concept. ${open ? "Hide" : "Show"} details`}
        className="block w-full text-left"
      >
        <div className="relative h-72 overflow-hidden">
          <div
            className="h-full w-full transition-transform duration-700 group-hover:scale-105"
            style={{ background: p.background }}
          />
          <span className="absolute left-5 top-5 rounded-full border border-fg/25 bg-bg/60 px-3 py-1 text-[11px] font-semibold uppercase tracking-widest text-fg backdrop-blur">
            Fictional concept
          </span>
          <span
            className="absolute bottom-5 left-6 font-display text-4xl font-bold tracking-tight"
            style={{ color: p.ink }}
          >
            {p.mark}
          </span>
        </div>

        <div className="px-7 pb-8 pt-6">
          <div className="flex items-center justify-between text-[13px] text-muted">
            <span>{p.category}</span>
            <span
              aria-hidden
              className={`flex h-7 w-7 items-center justify-center rounded-full border border-fg/20 text-base leading-none transition-transform duration-300 ${open ? "rotate-45 border-accent text-accent" : ""}`}
            >
              +
            </span>
          </div>
          <h3 className="mt-3 font-display text-2xl font-semibold tracking-tight">{p.title}</h3>
          <p className="mt-2 text-[15px] leading-relaxed text-muted">{p.summary}</p>

          <div className={`grid transition-all duration-500 ${open ? "mt-5 grid-rows-[1fr] opacity-100" : "grid-rows-[0fr] opacity-0"}`}>
            <div className="overflow-hidden">
              <p className="text-xs font-semibold uppercase tracking-widest text-accent">Explores</p>
              <ul className="mt-3 flex flex-wrap gap-2">
                {p.explores.map((e) => (
                  <li key={e} className="rounded-full border border-fg/15 px-3 py-1 text-[13px] text-fg/80">
                    {e}
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </button>
    </article>
  );
}
