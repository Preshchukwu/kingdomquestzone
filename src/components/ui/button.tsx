import { cva, type VariantProps } from "class-variance-authority";
import Link from "next/link";
import type { ComponentProps, ReactNode } from "react";

import { cn } from "@/lib/cn";

/** Chunky, pressable buttons (design-system §5). The offset shadow collapses on press. */
export const buttonVariants = cva(
  [
    "inline-flex items-center justify-center gap-3 rounded-pill font-brand font-semibold",
    "select-none whitespace-nowrap transition-[transform,box-shadow] duration-150 ease-[var(--ease-enter)]",
    "active:translate-y-[5px] active:shadow-none disabled:pointer-events-none disabled:opacity-60",
  ],
  {
    variants: {
      variant: {
        primary: "bg-kq-blue text-kq-navy shadow-chunk hover:-translate-y-0.5",
        secondary: "bg-kq-navy text-kq-white shadow-[0_6px_0_0_var(--color-kq-navy-900)] hover:-translate-y-0.5",
        buy: "bg-kq-coral text-kq-ink shadow-chunk hover:-translate-y-0.5",
        ghost: "border-2 border-kq-navy bg-transparent text-kq-navy hover:bg-kq-navy hover:text-kq-white",
      },
      size: {
        md: "min-h-12 px-6 text-base",
        lg: "min-h-14 px-8 text-lg",
      },
    },
    defaultVariants: { variant: "primary", size: "md" },
  },
);

type Variants = VariantProps<typeof buttonVariants>;

function IconTile({ children, inverted }: { children: ReactNode; inverted: boolean }) {
  return (
    <span
      className={cn(
        "-ml-3 grid size-9 place-items-center rounded-full",
        inverted ? "bg-kq-blue text-kq-navy" : "bg-kq-navy text-kq-white",
      )}
      aria-hidden
    >
      {children}
    </span>
  );
}

export function Button({
  variant,
  size,
  icon,
  className,
  children,
  ...props
}: ComponentProps<"button"> & Variants & { icon?: ReactNode }) {
  return (
    <button className={cn(buttonVariants({ variant, size }), className)} {...props}>
      {icon ? <IconTile inverted={variant === "secondary"}>{icon}</IconTile> : null}
      {children}
    </button>
  );
}

export function ButtonLink({
  variant,
  size,
  icon,
  className,
  children,
  ...props
}: ComponentProps<typeof Link> & Variants & { icon?: ReactNode }) {
  return (
    <Link className={cn(buttonVariants({ variant, size }), className)} {...props}>
      {icon ? <IconTile inverted={variant === "secondary"}>{icon}</IconTile> : null}
      {children}
    </Link>
  );
}
