type Props = { eyebrow: string; children: React.ReactNode; className?: string };

export default function SectionHeading({ eyebrow, children, className = "" }: Props) {
  return (
    <div className={className}>
      <p className="eyebrow">{eyebrow}</p>
      <h2 className="mt-4 font-display text-[clamp(2.25rem,5.5vw,4.25rem)] font-semibold leading-[1.02] tracking-[-0.035em]">
        {children}
      </h2>
    </div>
  );
}
