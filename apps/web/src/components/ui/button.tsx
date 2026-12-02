import type {
  AnchorHTMLAttributes,
  ButtonHTMLAttributes,
  ReactNode,
} from "react";

type Variant =
  | "primary"
  | "secondary"
  | "ghost"
  | "signal"
  | "inverse"
  | "outline-inverse";
type Size = "sm" | "md" | "lg";

const base =
  "inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-full font-semibold transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--wc-focus)] focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--wc-bg)] disabled:pointer-events-none disabled:opacity-55";

const variants: Record<Variant, string> = {
  primary:
    "bg-accent text-[var(--wc-accent-ink)] hover:bg-accent-hover",
  secondary:
    "border border-line bg-surface text-ink hover:bg-surface-2",
  ghost: "text-accent hover:bg-[var(--wc-accent-2)]",
  signal:
    "bg-[var(--wc-orange-ink)] text-[var(--wc-accent-ink)] hover:bg-[var(--wc-mark-ink)]",
  inverse:
    "bg-[var(--wc-surface)] text-[var(--wc-navy)] hover:bg-[var(--wc-accent-2)]",
  "outline-inverse":
    "border border-[var(--wc-navy-dim)] text-[var(--wc-navy-ink)] hover:bg-[var(--wc-navy-2)]",
};

const sizes: Record<Size, string> = {
  sm: "h-9 px-3 text-sm",
  md: "h-11 px-5 text-sm",
  lg: "h-12 px-6 text-base",
};

function classes(variant: Variant, size: Size, className?: string) {
  return [base, variants[variant], sizes[size], className]
    .filter(Boolean)
    .join(" ");
}

export function Button({
  variant = "primary",
  size = "md",
  className,
  children,
  type = "button",
  ...props
}: ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: Variant;
  size?: Size;
  children: ReactNode;
}) {
  return (
    <button type={type} className={classes(variant, size, className)} {...props}>
      {children}
    </button>
  );
}

export function ButtonLink({
  variant = "primary",
  size = "md",
  className,
  children,
  ...props
}: AnchorHTMLAttributes<HTMLAnchorElement> & {
  variant?: Variant;
  size?: Size;
  children: ReactNode;
}) {
  return (
    <a className={classes(variant, size, className)} {...props}>
      {children}
    </a>
  );
}
