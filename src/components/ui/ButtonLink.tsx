import Link from "next/link";
import { ArrowRight } from "lucide-react";
import type { ReactNode } from "react";
import { cn } from "@/lib/cn";

export type ButtonVariant = "primary" | "gold" | "outline" | "outline-light";
export type ButtonSize = "sm" | "md" | "lg";

const VARIANTS: Record<ButtonVariant, string> = {
  primary:
    "bg-heritage text-ivory ring-1 ring-inset ring-gold/40 shadow-[0_18px_40px_-22px_rgba(6,30,23,0.7)] hover:bg-forest hover:ring-gold/80",
  gold: "bg-gold text-forest ring-1 ring-inset ring-gold-soft/70 shadow-[0_18px_40px_-24px_rgba(212,175,55,0.65)] hover:bg-gold-soft",
  outline: "bg-transparent text-heritage ring-1 ring-inset ring-heritage/25 hover:bg-white/70 hover:ring-gold",
  "outline-light": "bg-transparent text-ivory ring-1 ring-inset ring-ivory/25 hover:text-gold-soft hover:ring-gold-soft",
};

const SIZES: Record<ButtonSize, string> = {
  sm: "min-h-10 px-5 py-2 text-[10.5px]",
  md: "min-h-12 px-7 py-3 text-[11px]",
  lg: "min-h-14 px-8 py-3.5 text-[11.5px]",
};

/** Shared button styling, also used by <button> elements in interactive tools. */
export function buttonClasses(variant: ButtonVariant = "primary", size: ButtonSize = "md", className?: string): string {
  return cn(
    "group/button relative inline-flex items-center justify-center gap-3 rounded-[2px] text-center font-sans font-semibold uppercase leading-tight tracking-[0.2em]",
    "transition-[background-color,color,box-shadow] duration-500 ease-[cubic-bezier(0.22,1,0.36,1)]",
    "disabled:pointer-events-none disabled:opacity-45",
    VARIANTS[variant],
    SIZES[size],
    className,
  );
}

interface ButtonLinkProps {
  href: string;
  children: ReactNode;
  variant?: ButtonVariant;
  size?: ButtonSize;
  className?: string;
  /** Leading icon. */
  icon?: ReactNode;
  /** Trailing arrow that glides on hover. */
  arrow?: boolean;
  /** Force external behaviour (opens in a new tab). Auto-detected for http(s) links. */
  external?: boolean;
  onClick?: () => void;
  "aria-label"?: string;
}

/**
 * A link styled as a button. Internal routes use next/link; http(s) links
 * open in a new tab; mailto:/tel:/wa.me links hand off to the device.
 */
export function ButtonLink({
  href,
  children,
  variant = "primary",
  size = "md",
  className,
  icon,
  arrow = false,
  external,
  onClick,
  "aria-label": ariaLabel,
}: ButtonLinkProps) {
  const classes = buttonClasses(variant, size, className);
  const content = (
    <>
      {icon}
      <span>{children}</span>
      {arrow && (
        <ArrowRight
          aria-hidden
          className="size-3.5 shrink-0 transition-transform duration-500 group-hover/button:translate-x-1"
        />
      )}
    </>
  );

  if (/^(mailto:|tel:)/i.test(href)) {
    return (
      <a href={href} className={classes} onClick={onClick} aria-label={ariaLabel}>
        {content}
      </a>
    );
  }
  if (external ?? /^https?:\/\//i.test(href)) {
    return (
      <a href={href} target="_blank" rel="noopener noreferrer" className={classes} onClick={onClick} aria-label={ariaLabel}>
        {content}
      </a>
    );
  }
  return (
    <Link href={href} className={classes} onClick={onClick} aria-label={ariaLabel}>
      {content}
    </Link>
  );
}
