export default function Logo({ className = "text-2xl" }: { className?: string }) {
  return (
    <span className={`inline-flex items-center gap-2.5 font-display font-bold tracking-tight ${className}`}>
      <span className="h-2.5 w-2.5 animate-pulseDot rounded-full bg-accent" aria-hidden />
      KILN
    </span>
  );
}
