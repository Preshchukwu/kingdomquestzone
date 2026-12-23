"use client";

import { ArrowLeft, Mail } from "lucide-react";
import { useId, useState, type FormEvent } from "react";
import { z } from "zod";

import { Button } from "@/components/ui/button";
import { Field, fieldAria, Input } from "@/components/ui/field";
import { SHOW_PLACEHOLDERS } from "@/lib/placeholders";

const emailSchema = z.email();

function GoogleMark() {
  return (
    <svg viewBox="0 0 24 24" className="size-5" aria-hidden>
      <path
        fill="#4285F4"
        d="M23.5 12.3c0-.8-.1-1.6-.2-2.3H12v4.4h6.5a5.6 5.6 0 0 1-2.4 3.6v3h3.9c2.3-2.1 3.5-5.2 3.5-8.7Z"
      />
      <path
        fill="#34A853"
        d="M12 24c3.2 0 6-1.1 7.9-2.9l-3.9-3c-1.1.7-2.4 1.2-4 1.2-3.1 0-5.7-2.1-6.7-4.9h-4v3.1A12 12 0 0 0 12 24Z"
      />
      <path fill="#FBBC05" d="M5.3 14.4a7.2 7.2 0 0 1 0-4.6V6.7h-4a12 12 0 0 0 0 10.8l4-3.1Z" />
      <path fill="#EA4335" d="M12 4.8c1.8 0 3.3.6 4.6 1.8l3.4-3.4A12 12 0 0 0 1.3 6.7l4 3.1C6.3 6.9 8.9 4.8 12 4.8Z" />
    </svg>
  );
}

/**
 * Sign-in UI: email one-time code or Google (Supabase Auth, architecture.md). Not connected yet:
 * the data-layer phase wires signInWithOtp / verifyOtp / signInWithOAuth.
 */
export function SignInForm() {
  const id = useId();
  const [step, setStep] = useState<"email" | "code">("email");
  const [email, setEmail] = useState("");
  const [error, setError] = useState<string | undefined>();

  const sendCode = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const value = String(new FormData(e.currentTarget).get("email") ?? "").trim();
    if (!emailSchema.safeParse(value).success) {
      setError("Please enter a valid email address.");
      return;
    }
    setError(undefined);
    setEmail(value);
    setStep("code"); // TODO(setup): call Supabase signInWithOtp here.
  };

  return (
    <div className="rounded-panel bg-kq-white p-6 shadow-chunk sm:p-10">
      {step === "email" ? (
        <>
          {/* TODO(setup): Google sign-in via Supabase OAuth. */}
          <Button variant="ghost" size="lg" className="w-full" disabled>
            <GoogleMark /> Continue with Google
          </Button>
          <div className="my-6 flex items-center gap-4 text-sm font-semibold text-kq-ink/50">
            <span className="h-px flex-1 bg-kq-navy/15" /> or <span className="h-px flex-1 bg-kq-navy/15" />
          </div>
          <form noValidate onSubmit={sendCode} className="space-y-5">
            <Field
              id={`${id}-email`}
              label="Email"
              hint="We'll email you a 6-digit code. No password needed."
              error={error}
            >
              <Input
                {...fieldAria(`${id}-email`, error, true)}
                name="email"
                type="email"
                autoComplete="email"
                inputMode="email"
              />
            </Field>
            <Button type="submit" variant="buy" size="lg" className="w-full" icon={<Mail className="size-5" />}>
              Email me a code
            </Button>
          </form>
        </>
      ) : (
        <form noValidate onSubmit={(e) => e.preventDefault()} className="space-y-5">
          <button
            type="button"
            onClick={() => setStep("email")}
            className="flex min-h-10 items-center gap-1.5 font-brand text-sm font-semibold text-kq-blue-700 hover:text-kq-navy"
          >
            <ArrowLeft className="size-4" aria-hidden /> Use a different email
          </button>
          <p className="text-body font-medium text-kq-ink/80">
            We sent a code to <strong className="text-kq-navy">{email}</strong>. It may take a minute to arrive.
          </p>
          <Field id={`${id}-code`} label="6-digit code">
            <Input
              id={`${id}-code`}
              name="code"
              inputMode="numeric"
              autoComplete="one-time-code"
              pattern="[0-9]{6}"
              maxLength={6}
              className="text-center font-poster text-3xl tracking-[0.5em]"
            />
          </Field>
          <Button type="submit" variant="buy" size="lg" className="w-full" disabled>
            Sign in
          </Button>
        </form>
      )}
      {SHOW_PLACEHOLDERS ? (
        <p className="mt-6 rounded-xl border-2 border-dashed border-kq-navy/25 px-4 py-3 text-sm font-medium text-kq-ink/65">
          TODO(setup): sign-in works once Supabase is connected. No email is sent yet.
        </p>
      ) : null}
    </div>
  );
}
