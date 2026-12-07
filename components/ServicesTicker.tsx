import { TICKER_ITEMS } from "@/lib/data";

export default function ServicesTicker() {
  // Rendered twice so the -50% translate loops without a visible jump.
  const items = [...TICKER_ITEMS, ...TICKER_ITEMS];
  return (
    <div aria-hidden className="group overflow-hidden border-y border-line py-6">
      <div className="flex w-max animate-marquee gap-14 font-display text-3xl font-medium tracking-tight text-fg/30 group-hover:[animation-play-state:paused] md:text-4xl">
        {items.map((t, i) => (
          <span key={i} className="whitespace-nowrap">
            {t} <span className="ml-14 text-accent">✦</span>
          </span>
        ))}
      </div>
    </div>
  );
}
