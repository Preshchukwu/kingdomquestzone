"use client";

import { MessageCircle, PencilLine, Send } from "lucide-react";
import { useSearchParams } from "next/navigation";
import { useId, useState, type FormEvent } from "react";

import { Button } from "@/components/ui/button";
import { ContentPlaceholder } from "@/components/ui/content-placeholder";
import { Field, fieldAria, Input, Select, Textarea } from "@/components/ui/field";
import { AGE_GROUP_LABELS, GUESTS } from "@/content/party-planner";
import { WHATSAPP_IS_PLACEHOLDER } from "@/content/site";
import { AGE_GROUPS, bookingRequestSchema, EVENT_TYPES } from "@/lib/schemas/booking";
import { bookingMessage, whatsappLink } from "@/lib/whatsapp";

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
  eventType: "What kind of event is it?",
  eventDate: "Please pick a date for your event.",
  guestCount: "Roughly how many guests (2 to 500)?",
  ageGroup: "Who's coming?",
  city: "Which city or town is the event in?",
  venue: "That venue name is a little long.",
  message: "That message is a little long (2,000 characters max).",
};

/**
 * Bookings go to the team on WhatsApp (owner decision, 2026-12-23): the form gathers the key details,
 * then opens WhatsApp with a ready-made message. No email/phone fields: WhatsApp shows the sender.
 */
const whatsappSchema = bookingRequestSchema.pick({
  fullName: true,
  eventType: true,
  eventDate: true,
  guestCount: true,
  ageGroup: true,
  city: true,
  venue: true,
  message: true,
});

type Values = Record<string, string>;
type Errors = Partial<Record<string, string>>;

function prefill(params: URLSearchParams): Values {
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

/** Open WhatsApp in a new tab (laptops: WhatsApp Web); if a pop-up blocker stops that, go there directly. */
function openWhatsApp(url: string) {
  const w = window.open(url, "_blank");
  if (w) w.opener = null;
  else window.location.assign(url);
}

function BookingFormInner({ initial }: { initial: Values }) {
  const id = useId();
  const f = (name: string) => `${id}-${name}`;
  const [errors, setErrors] = useState<Errors>({});
  const [values, setValues] = useState<Values>(initial);
  const [sentUrl, setSentUrl] = useState<string | null>(null);

  const onSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const form = e.currentTarget;
    const raw = Object.fromEntries(new FormData(form)) as Values;
    setValues(raw);
    const input: Partial<Values> = { ...raw };
    // Empty optional fields → undefined, so the schema treats them as not given.
    for (const k of ["venue", "message"] as const) if (input[k] === "") delete input[k];

    const parsed = whatsappSchema.safeParse(input);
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
    if (firstBad || !parsed.success) {
      form.querySelector<HTMLElement>(`[name="${firstBad}"]`)?.focus();
      return;
    }

    const d = parsed.data;
    const url = whatsappLink(
      bookingMessage({
        ...d,
        eventType: EVENT_LABELS[d.eventType],
        ageGroup: AGE_GROUP_LABELS[d.ageGroup],
      }),
    );
    openWhatsApp(url);
    setSentUrl(url);
  };

  if (sentUrl) {
    return (
      <div role="status" className="rounded-panel bg-kq-navy p-8 text-center text-kq-cream sm:p-12">
        <MessageCircle className="mx-auto size-14 text-kq-sun" aria-hidden />
        <h3 className="mt-5 font-brand text-h2 font-bold text-kq-white">Almost there!</h3>
        <p className="mx-auto mt-3 max-w-md text-lead font-medium text-kq-cream/80">
          WhatsApp has opened with your party details. <strong className="text-kq-white">Press send</strong> in WhatsApp
          and we&apos;ll reply there to plan the fun.
        </p>
        <div className="mt-8 flex flex-wrap justify-center gap-3">
          <a
            href={sentUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex min-h-12 items-center gap-3 rounded-pill bg-kq-blue px-6 font-brand font-semibold text-kq-navy shadow-chunk-sm transition-transform hover:-translate-y-0.5 motion-reduce:transition-none"
          >
            <MessageCircle className="size-5" aria-hidden /> Open WhatsApp again
          </a>
          <Button
            variant="ghost"
            size="lg"
            onClick={() => setSentUrl(null)}
            className="border-kq-sky text-kq-sky hover:bg-kq-sky hover:text-kq-navy"
            icon={<PencilLine className="size-5" />}
          >
            Change my details
          </Button>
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
        Fill this in and we&apos;ll open WhatsApp with your details ready to send. All fields are needed unless marked
        optional.
      </p>

      {WHATSAPP_IS_PLACEHOLDER ? (
        <ContentPlaceholder title="WhatsApp number" className="mb-8">
          Bookings go to a placeholder number for now. Put the team&apos;s WhatsApp Business number in
          src/content/site.ts before launch.
        </ContentPlaceholder>
      ) : null}

      <fieldset className="grid gap-6 sm:grid-cols-2">
        <legend className="mb-4 font-brand text-h3 font-bold text-kq-navy">About your event</legend>
        <Field id={f("fullName")} label="Your name" error={err("fullName")} className="sm:col-span-2">
          <Input
            {...fieldAria(f("fullName"), err("fullName"))}
            name="fullName"
            autoComplete="name"
            defaultValue={values.fullName}
            required
          />
        </Field>
        <Field id={f("eventType")} label="Type of event" error={err("eventType")}>
          <Select
            {...fieldAria(f("eventType"), err("eventType"))}
            name="eventType"
            defaultValue={values.eventType ?? ""}
            required
          >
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
          <Input
            {...fieldAria(f("eventDate"), err("eventDate"))}
            name="eventDate"
            type="date"
            defaultValue={values.eventDate}
            required
          />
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
            defaultValue={values.guestCount}
            required
          />
        </Field>
        <Field id={f("ageGroup")} label="Who's coming?" error={err("ageGroup")}>
          <Select
            {...fieldAria(f("ageGroup"), err("ageGroup"))}
            name="ageGroup"
            defaultValue={values.ageGroup ?? ""}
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
          <Input
            {...fieldAria(f("city"), err("city"))}
            name="city"
            autoComplete="address-level2"
            defaultValue={values.city}
            required
          />
        </Field>
        <Field id={f("venue")} label="Venue" optional error={err("venue")}>
          <Input
            {...fieldAria(f("venue"), err("venue"))}
            name="venue"
            placeholder="e.g. church hall, home"
            defaultValue={values.venue}
          />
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
            defaultValue={values.message}
          />
        </Field>
      </fieldset>

      <div className="mt-10 flex flex-wrap items-center gap-4">
        <Button type="submit" variant="buy" size="lg" icon={<Send className="size-5" />}>
          Send on WhatsApp
        </Button>
        <p className="text-small font-medium text-kq-ink/60">No payment now. We&apos;ll reply to plan the details.</p>
      </div>
    </form>
  );
}

/** Static stand-in while the form (which reads the URL) loads. Same height, no layout jump. */
export function BookingFormFallback() {
  return <div className="h-[52rem] rounded-panel bg-kq-white shadow-chunk sm:h-[40rem]" aria-hidden />;
}
