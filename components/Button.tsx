import type { ButtonHTMLAttributes, AnchorHTMLAttributes } from "react";

type Variant = "primary" | "ghost";

const base =
  "group inline-flex min-h-12 items-center justify-center gap-2 rounded-full border px-7 font-display text-[15px] font-semibold transition-all duration-300 hover:-translate-y-0.5 disabled:cursor-not-allowed disabled:opacity-60 disabled:hover:translate-y-0";
const variants: Record<Variant, string> = {
  primary: "border-accent bg-accent text-bg hover:shadow-[0_14px_40px_rgba(198,255,0,0.25)]",
  ghost: "border-fg/20 bg-transparent text-fg hover:border-accent hover:text-accent",
};

type LinkProps = AnchorHTMLAttributes<HTMLAnchorElement> & { href: string; variant?: Variant };
type BtnProps = ButtonHTMLAttributes<HTMLButtonElement> & { href?: undefined; variant?: Variant };

export default function Button(props: LinkProps | BtnProps) {
  const { variant = "primary", className = "", children, ...rest } = props;
  const cls = `${base} ${variants[variant]} ${className}`;
  if ("href" in rest && rest.href) {
    return (
      <a {...(rest as AnchorHTMLAttributes<HTMLAnchorElement>)} className={cls}>
        {children}
      </a>
    );
  }
  return (
    <button type="button" {...(rest as ButtonHTMLAttributes<HTMLButtonElement>)} className={cls}>
      {children}
    </button>
  );
}
