import Button from "./Button";
import Container from "./Container";

const META = ["Brand identity", "Web design & development", "Digital product design"];

export default function Hero() {
  return (
    <section id="top" className="relative isolate overflow-hidden pb-20 pt-36 md:pb-28 md:pt-48">
      <div
        aria-hidden
        className="absolute inset-0 -z-10"
        style={{ background: "radial-gradient(55% 55% at 82% 8%, rgba(198,255,0,0.17), transparent 70%)" }}
      />
      <div aria-hidden className="grid-bg absolute inset-0 -z-10" />

      <Container>
        <p className="inline-flex animate-rise items-center gap-3 rounded-full border border-fg/15 px-4 py-2 text-[13px] text-muted">
          <span className="h-2 w-2 rounded-full bg-accent" aria-hidden />
          Independent digital studio
        </p>

        <h1
          className="mt-8 max-w-[15ch] animate-rise font-display text-[clamp(3.25rem,10vw,8.5rem)] font-semibold leading-[0.93] tracking-[-0.045em]"
          style={{ animationDelay: "0.1s" }}
        >
          Digital design with <span className="italic text-accent">intent.</span>
        </h1>

        <p
          className="mt-8 max-w-xl animate-rise text-lg leading-relaxed text-muted md:text-xl"
          style={{ animationDelay: "0.25s" }}
        >
          KILN creates brand identities, websites and digital products, shaped by clear thinking, precise detail and restraint.
        </p>

        <div className="mt-10 flex animate-rise flex-wrap gap-4" style={{ animationDelay: "0.4s" }}>
          <Button href="#contact">
            Start a project
            <span aria-hidden className="transition-transform duration-300 group-hover:translate-x-1">→</span>
          </Button>
          <Button href="#work" variant="ghost">
            View selected work
          </Button>
        </div>

        <ul
          className="mt-20 grid animate-rise gap-px overflow-hidden rounded-2xl border border-line bg-line text-sm sm:grid-cols-3 md:mt-28"
          style={{ animationDelay: "0.55s" }}
        >
          {META.map((m, i) => (
            <li key={m} className="flex items-center justify-between bg-bg px-6 py-5 text-muted">
              <span>{m}</span>
              <span className="font-display text-accent">0{i + 1}</span>
            </li>
          ))}
        </ul>
      </Container>
    </section>
  );
}
