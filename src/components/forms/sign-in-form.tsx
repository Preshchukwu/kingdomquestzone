"use client";

import { ArrowLeft, LogIn, Mail } from "lucide-react";
import { useSearchParams } from "next/navigation";
import { useId, useState, type FormEvent } from "react";
import { z } from "zod";

import { Button } from "@/components/ui/button";
import { Field, fieldAria, Input } from "@/components/ui/field";
import { SHOW_PLACEHOLDERS } from "@/lib/placeholders";
import { safeNext } from "@/lib/safe-next";
import { supabaseBrowser } from "@/lib/supabase-browser";

const emailSchema = z.email();
/** Supabase sends a 6-digit code by default; projects can set up to 8. */
const codeSchema = z.string().regex(/^\d{6,8}$/);

type AuthErr = { code?: string; status?: number; message?: string } | null | undefined;

/** Supabase error → words a customer understands. */
function friendly(err: AuthErr, step: "email" | "code"): string {
  const code = err?.code ?? "";
  if (err?.status === 429 || code.includes("rate_limit")) {
    return "Too many codes asked for. Please wait a minute, then try again.";
  }
  if (code === "otp_expired" || code === "invalid_credentials" || /expired|invalid/i.test(err?.message ?? "")) {
    return step === "code"
      ? "That code didn't work or has expired. Check the latest email, or send a new code."
      : "Please check your email address.";
  }
  if (code === "email_address_invalid") return "Please enter a valid email address.";
  if (/fetch|network/i.test(err?.message ?? "")) return "We couldn't connect. Check your internet and try again.";
  return "Something went wrong. Please try again in a moment.";
}

/** Sign in with a one-time code sent by email (Supabase Auth). No passwords. New emails get an account. */
export function SignInForm() {
  const params = useSearchParams();
  const next = safeNext(params.get("next"));
  const id = useId();
  const [step, setStep] = useState<"email" | "code">("email");
  const [email, setEmail] = useState("");
  const [error, setError] = useState<string | undefined>();
  const [busy, setBusy] = useState(false);
  const [resent, setResent] = useState(false);

  const send = async (address: string) => {
    setBusy(true);
    setError(undefined);
    try {
      const { error: err } = await supabaseBrowser().auth.signInWithOtp({
        email: address,
        options: { shouldCreateUser: true },
      });
      if (err) {
        setError(friendly(err, "email"));
        return false;
      }
      return true;
    } catch (err) {
      setError(friendly({ message: err instanceof Error ? err.message : "" }, "email"));
      return false;
    } finally {
      setBusy(false);
    }
  };

  const sendCode = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const value = String(new FormData(e.currentTarget).get("email") ?? "").trim();
    if (!emailSchema.safeParse(value).success) {
      setError("Please enter a valid email address.");
      return;
    }
    if (await send(value)) {
      setEmail(value);
      setResent(false);
      setStep("code");
    }
  };

  const verify = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const token = String(new FormData(e.currentTarget).get("code") ?? "").replace(/\s/g, "");
    if (!codeSchema.safeParse(token).success) {
      setError("Enter the code from the email (numbers only).");
      return;
    }
    setBusy(true);
    setError(undefined);
    try {
      const { error: err } = await supabaseBrowser().auth.verifyOtp({ email, token, type: "email" });
      if (err) {
        setError(friendly(err, "code"));
        setBusy(false);
        return;
      }
      // Full navigation so every server-rendered part of the site sees the new session cookie.
      window.location.assign(next);
    } catch (err) {
      setError(friendly({ message: err instanceof Error ? err.message : "" }, "code"));
      setBusy(false);
    }
  };

  return (
    <div className="rounded-panel bg-kq-white p-6 shadow-chunk sm:p-10">
      {step === "email" ? (
        <form noValidate onSubmit={sendCode} className="space-y-5">
          <Field
            id={`${id}-email`}
            label="Email"
            hint="We'll email you a sign-in code. No password needed."
            error={error}
          >
            <Input
              {...fieldAria(`${id}-email`, error, true)}
              name="email"
              type="email"
              autoComplete="email"
              inputMode="email"
              defaultValue={email}
            />
          </Field>
          <Button
            type="submit"
            variant="buy"
            size="lg"
            className="w-full"
            disabled={busy}
            icon={<Mail className="size-5" />}
          >
            {busy ? "Sending…" : "Email me a code"}
          </Button>
        </form>
      ) : (
        <form noValidate onSubmit={verify} className="space-y-5">
          <button
            type="button"
            onClick={() => {
              setStep("email");
              setError(undefined);
            }}
            className="flex min-h-10 items-center gap-1.5 font-brand text-sm font-semibold text-kq-blue-700 hover:text-kq-navy"
          >
            <ArrowLeft className="size-4" aria-hidden /> Use a different email
          </button>
          <p className="text-body font-medium text-kq-ink/80" role="status">
            {resent ? "New code sent to " : "We sent a code to "}
            <strong className="text-kq-navy">{email}</strong>. It may take a minute to arrive, so check spam too.
          </p>
          <Field id={`${id}-code`} label="Code from the email" error={error}>
            <Input
              {...fieldAria(`${id}-code`, error)}
              name="code"
              inputMode="numeric"
              autoComplete="one-time-code"
              maxLength={8}
              autoFocus
              className="text-center font-poster text-3xl tracking-[0.4em]"
            />
          </Field>
          <Button
            type="submit"
            variant="buy"
            size="lg"
            className="w-full"
            disabled={busy}
            icon={<LogIn className="size-5" />}
          >
            {busy ? "Checking…" : "Sign in"}
          </Button>
          <button
            type="button"
            disabled={busy}
            onClick={async () => {
              if (await send(email)) setResent(true);
            }}
            className="mx-auto flex min-h-11 items-center px-3 font-brand text-sm font-semibold text-kq-blue-700 hover:text-kq-navy disabled:opacity-50"
          >
            Send a new code
          </button>
        </form>
      )}
      {SHOW_PLACEHOLDERS ? (
        <p className="mt-6 rounded-xl border-2 border-dashed border-kq-navy/25 px-4 py-3 text-sm font-medium text-kq-ink/65">
          TODO(setup): until Resend is connected, Supabase only emails people on the team&apos;s Supabase account, a few
          per hour.
        </p>
      ) : null}
    </div>
  );
}

/** Same-size stand-in while the form (which reads ?next=) loads. */
export function SignInFormFallback() {
  return <div className="h-[19rem] rounded-panel bg-kq-white shadow-chunk" aria-hidden />;
}
