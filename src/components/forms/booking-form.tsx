"use client";

import { CalendarHeart, PartyPopper, Send } from "lucide-react";
import { useSearchParams } from "next/navigation";
import { useId, useState, type FormEvent } from "react";

import { Button, ButtonLink } from "@/components/ui/button";
import { Field, fieldAria, Input, Select, Textarea } from "@/components/ui/field";
import { AGE_GROUP_LABELS, GUESTS } from "@/content/party-planner";
import { apiFetch, friendlyError } from "@/lib/api";
import { AGE_GROUPS, bookingRequestSchema, EVENT_TYPES } from "@/lib/schemas/booking";
import { Turnstile } from "./turnstile";

const EVENT_LABELS: Record<(typeof EVENT_TYPES)[number], string> = {
  birthday: "Birthday party",
  "youth-meeting": "Youth meeting",
  "church-social": "Church social",
  wedding: "Wedding",
  corporate: "Work / team event",
  other: "Something else",
};

/** Friendly copy per field (zod messages are for developers). */
const FIELD_ERRORS: Record<string, string> = {
  fullName: "Please tell us your name.",
  email: "Please enter a valid email address.",
  phone: "Please enter a phone number we can call or WhatsApp.",
  eventType: "What kind of event is it?",
  eventDate: "Please pick a date for your event.",
  guestCount: "Roughly how many guests (2 to 500)?",
  ageGroup: "Who's coming?",
  city: "Which city or town is the event in?",
  venue: "That venue name is a little long.",
  message: "That message is a little long (2,000 characters max).",
};

const clientSchema = bookingRequestSchema.omit({ turnstileToken: true });
type Errors = Partial<Record<string, string>>;

function prefill(params: URLSearchParams) {
  const guests = Number(params.get("guests"));
  const age = params.get("ageGroup");
  return {
    guestCount: Number.isFinite(guests) && guests >= 2 && guests <= 500 ? String(guests) : "",
    ageGroup: AGE_GROUPS.includes(age as (typeof AGE_GROUPS)[number]) ? (age as string) : "",
  };
}

/** Wrapper keyed on the query so arriving from the planner (same page) re-fills the form. */
export function BookingForm() {
  const params = useSearchParams();
  return <BookingFormInner key={params.toString()} initial={prefill(params)} />;
}

function BookingFormInner({ initial }: { initial: { guestCount: string; ageGroup: string } }) {
  const id = useId();
  const f = (name: string) => `${id}-${name}`;
  const [errors, setErrors] = useState<Errors>({});
  const [status, setStatus] = useState<"idle" | "sending" | "sent" | "failed">("idle");
  const [message, setMessage] = useState("");
  const [token, setToken] = useState("");
  const [resetKey, setResetKey] = useState(0);

  const onSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const form = e.currentTarget;
    const raw = Object.fromEntries(new FormData(form));
    // Empty optional fields → undefined, so the schema treats them as not given.
    for (const k of ["venue", "message"] as const) if (raw[k] === "") delete raw[k];

    const parsed = clientSchema.safeParse(raw);
    const next: Errors = {};
    if (!parsed.success) {
      for (const issue of parsed.error.issues) {
        const key = String(issue.path[0] ?? "");
        if (key && !next[key]) next[key] = FIELD_ERRORS[key] ?? "Please check this field.";
      }
    } else if (parsed.data.eventDate < new Date().toISOString().slice(0, 10)) {
      next.eventDate = "Please choose a date in the future.";
    }
    setErrors(next);
    const firstBad = Object.keys(next)[0];
    if (firstBad) {
      form.querySelector<HTMLElement>(`[name="${firstBad}"]`)?.focus();
      return;
    }

    setStatus("sending");
    setMessage("");
    try {
      await apiFetch<{ id: string | null }>("/api/bookings", {
        method: "POST",
        json: { ...raw, turnstileToken: token },
      });
      setStatus("sent");
    } catch (err) {
      setStatus("failed");
      setMessage(friendlyError(err));
      setToken("");
      setResetKey((k) => k + 1);
    }
  };

  if (status === "sent") {
    return (
      <div role="status" className="rounded-panel bg-kq-navy p-8 text-center text-kq-cream sm:p-12">
        <PartyPopper className="mx-auto size-14 text-kq-sun" aria-hidden />
        <h3 className="mt-5 font-brand text-h2 font-bold text-kq-white">Request received!</h3>
        <p className="mx-auto mt-3 max-w-md text-lead font-medium text-kq-cream/80">
          Thank you. We&apos;ve got your party details and we&apos;ll be in touch soon to plan the fun.
        </p>
        <div className="mt-8 flex justify-center">
          <ButtonLink href="/games" variant="primary">
            Explore our games meanwhile
          </ButtonLink>
        </div>
      </div>
    );
  }

  const err = (name: string) => errors[name];
  return (
    <form
      noValidate
      onSubmit={onSubmit}
      className="relative rounded-panel bg-kq-white p-6 shadow-chunk sm:p-10"
      aria-describedby={`${id}-req`}
    >
      <p id={`${id}-req`} className="mb-8 text-small font-medium text-kq-ink/65">
        All fields are needed unless marked optional. We only use your details to plan your event.
      </p>

      <fieldset className="grid gap-6 sm:grid-cols-2">
        <legend className="mb-4 font-brand text-h3 font-bold text-kq-navy">About you</legend>
        <Field id={f("fullName")} label="Your name" error={err("fullName")} className="sm:col-span-2">
          <Input {...fieldAria(f("fullName"), err("fullName"))} name="fullName" autoComplete="name" required />
        </Field>
        <Field id={f("email")} label="Email" error={err("email")}>
          <Input
            {...fieldAria(f("email"), err("email"))}
            name="email"
            type="email"
            autoComplete="email"
            inputMode="email"
            required
          />
        </Field>
        <Field id={f("phone")} label="Phone / WhatsApp" hint="e.g. 0803 123 4567" error={err("phone")}>
          <Input
            {...fieldAria(f("phone"), err("phone"), true)}
            name="phone"
            type="tel"
            autoComplete="tel"
            inputMode="tel"
            required
          />
        </Field>
      </fieldset>

      <fieldset className="mt-10 grid gap-6 sm:grid-cols-2">
        <legend className="mb-4 font-brand text-h3 font-bold text-kq-navy">About the event</legend>
        <Field id={f("eventType")} label="Type of event" error={err("eventType")}>
          <Select {...fieldAria(f("eventType"), err("eventType"))} name="eventType" defaultValue="" required>
            <option value="" disabled>
              Choose one
            </option>
            {EVENT_TYPES.map((t) => (
              <option key={t} value={t}>
                {EVENT_LABELS[t]}
              </option>
            ))}
          </Select>
        </Field>
        <Field id={f("eventDate")} label="Date" error={err("eventDate")}>
          <Input {...fieldAria(f("eventDate"), err("eventDate"))} name="eventDate" type="date" required />
        </Field>
        <Field
          id={f("guestCount")}
          label="Number of guests"
          hint={`About how many? (${GUESTS.min} to 500)`}
          error={err("guestCount")}
        >
          <Input
            {...fieldAria(f("guestCount"), err("guestCount"), true)}
            name="guestCount"
            type="number"
            inputMode="numeric"
            min={2}
            max={500}
            defaultValue={initial.guestCount}
            required
          />
        </Field>
        <Field id={f("ageGroup")} label="Who's coming?" error={err("ageGroup")}>
          <Select
            {...fieldAria(f("ageGroup"), err("ageGroup"))}
            name="ageGroup"
            defaultValue={initial.ageGroup}
            required
          >
            <option value="" disabled>
              Choose one
            </option>
            {AGE_GROUPS.map((g) => (
              <option key={g} value={g}>
                {AGE_GROUP_LABELS[g]}
              </option>
            ))}
          </Select>
        </Field>
        <Field id={f("city")} label="City or town" error={err("city")}>
          <Input {...fieldAria(f("city"), err("city"))} name="city" autoComplete="address-level2" required />
        </Field>
        <Field id={f("venue")} label="Venue" optional error={err("venue")}>
          <Input {...fieldAria(f("venue"), err("venue"))} name="venue" placeholder="e.g. church hall, home" />
        </Field>
        <Field
          id={f("message")}
          label="Anything else we should know?"
          optional
          error={err("message")}
          className="sm:col-span-2"
        >
          <Textarea
            {...fieldAria(f("message"), err("message"))}
            name="message"
            maxLength={2000}
            placeholder="The occasion, the vibe you want, timing…"
          />
        </Field>
      </fieldset>

      {/* Honeypot: hidden from people, tempting to bots. Must stay empty. */}
      <div aria-hidden className="absolute -left-[9999px] h-px w-px overflow-hidden">
        <label>
          Website
          <input name="website" tabIndex={-1} autoComplete="off" defaultValue="" />
        </label>
      </div>

      <div className="mt-10">
        <Turnstile onToken={setToken} resetKey={resetKey} />
      </div>

      {status === "failed" ? (
        <p role="alert" className="mt-6 rounded-xl bg-kq-coral/15 px-4 py-3 font-semibold text-kq-coral-700">
          {message} If it keeps happening, message us on Instagram @kingdomquestzone.
        </p>
      ) : null}

      <div className="mt-8 flex flex-wrap items-center gap-4">
        <Button
          type="submit"
          variant="buy"
          size="lg"
          disabled={status === "sending"}
          icon={status === "sending" ? <CalendarHeart className="size-5 animate-pulse" /> : <Send className="size-5" />}
        >
          {status === "sending" ? "Sending…" : "Send my request"}
        </Button>
        <p className="text-small font-medium text-kq-ink/60">No payment now. We&apos;ll reply to plan the details.</p>
      </div>
    </form>
  );
}

/** Static stand-in while the form (which reads the URL) loads. Same height, no layout jump. */
export function BookingFormFallback() {
  return <div className="h-[60rem] rounded-panel bg-kq-white shadow-chunk sm:h-[46rem]" aria-hidden />;
}
