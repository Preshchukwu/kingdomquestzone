import type { ComponentProps, ReactNode } from "react";

import { cn } from "@/lib/cn";

/** Design-system §5: 52px fields, 2px navy border, rounded-xl, sun focus ring. */
export const fieldClass = cn(
  "min-h-13 w-full rounded-xl border-2 border-kq-navy/25 bg-kq-white px-4 py-3 font-sans text-base text-kq-ink",
  "placeholder:text-kq-ink/45 transition-colors hover:border-kq-navy/50",
  "focus-visible:border-kq-navy focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-kq-sun",
  "aria-invalid:border-kq-coral-700 disabled:cursor-not-allowed disabled:opacity-60",
);

/** Label + control + hint/error, wired with ids so screen readers read them together. */
export function Field({
  id,
  label,
  hint,
  error,
  optional = false,
  children,
  className,
}: {
  id: string;
  label: string;
  hint?: ReactNode;
  error?: string;
  optional?: boolean;
  children: ReactNode;
  className?: string;
}) {
  return (
    <div className={className}>
      <label htmlFor={id} className="mb-2 flex items-baseline justify-between font-brand font-semibold text-kq-navy">
        {label}
        {optional ? <span className="text-sm font-medium text-kq-ink/55">Optional</span> : null}
      </label>
      {children}
      {error ? (
        <p id={`${id}-error`} className="mt-1.5 text-sm font-semibold text-kq-coral-700" role="alert">
          {error}
        </p>
      ) : hint ? (
        <p id={`${id}-hint`} className="mt-1.5 text-sm text-kq-ink/60">
          {hint}
        </p>
      ) : null}
    </div>
  );
}

/** aria props for a control inside <Field>. */
export function fieldAria(id: string, error?: string, hint?: boolean) {
  return {
    id,
    "aria-invalid": error ? true : undefined,
    "aria-describedby": error ? `${id}-error` : hint ? `${id}-hint` : undefined,
  } as const;
}

export function Input({ className, ...props }: ComponentProps<"input">) {
  return <input className={cn(fieldClass, className)} {...props} />;
}

export function Textarea({ className, ...props }: ComponentProps<"textarea">) {
  return <textarea className={cn(fieldClass, "min-h-32 resize-y", className)} {...props} />;
}

export function Select({ className, children, ...props }: ComponentProps<"select">) {
  return (
    <select
      className={cn(
        fieldClass,
        "appearance-none bg-[length:1.25rem] bg-[right_1rem_center] bg-no-repeat pr-11 kq-select",
        className,
      )}
      {...props}
    >
      {children}
    </select>
  );
}
