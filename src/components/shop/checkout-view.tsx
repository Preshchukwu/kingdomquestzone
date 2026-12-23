"use client";

import { Lock, LogIn } from "lucide-react";
import Link from "next/link";
import { useId } from "react";

import { Button, ButtonLink } from "@/components/ui/button";
import { Field, Input, Textarea } from "@/components/ui/field";
import { SHOW_PLACEHOLDERS } from "@/lib/placeholders";
import { OrderSummary, useCartRows } from "./cart-view";

/**
 * Checkout UI (shop phase builds the logic: POST /api/checkout → Flutterwave hosted page).
 * For now the pay button is disabled: no prices, no live payments.
 */
export function CheckoutView() {
  const id = useId();
  const { rows, hydrated, subtotalMinor } = useCartRows();
  const hasPhysical = rows.some((r) => r.product.kind !== "digital");
  const hasDigital = rows.some((r) => r.product.kind !== "physical");

  if (!hydrated) return <div className="h-96 rounded-panel bg-kq-white/60" aria-hidden />;
  if (rows.length === 0) {
    return (
      <div className="rounded-panel bg-kq-white p-10 text-center shadow-chunk">
        <h2 className="font-brand text-h2 font-bold text-kq-navy">Nothing to check out yet.</h2>
        <div className="mt-6 flex justify-center">
          <ButtonLink href="/shop" variant="buy">
            Go to the shop
          </ButtonLink>
        </div>
      </div>
    );
  }

  return (
    <div className="grid items-start gap-8 lg:grid-cols-[1fr_24rem]">
      <form className="space-y-8" onSubmit={(e) => e.preventDefault()} aria-describedby={`${id}-soon`}>
        {hasDigital ? (
          <div className="flex flex-wrap items-center justify-between gap-4 rounded-panel bg-kq-blue-100 p-6">
            <p className="max-w-md font-medium text-kq-navy">
              <strong className="font-brand">Sign in to buy e-versions.</strong> Your games attach to your account so
              you can play them on your devices.
            </p>
            <ButtonLink href="/sign-in?next=/checkout" variant="secondary" icon={<LogIn className="size-5" />}>
              Sign in
            </ButtonLink>
          </div>
        ) : null}

        <fieldset className="grid gap-6 rounded-panel bg-kq-white p-6 shadow-chunk sm:grid-cols-2 sm:p-8">
          <legend className="sr-only">Contact details</legend>
          <h2 className="font-brand text-h3 font-bold text-kq-navy sm:col-span-2">Contact details</h2>
          <Field id={`${id}-name`} label="Full name" className="sm:col-span-2">
            <Input id={`${id}-name`} name="fullName" autoComplete="name" />
          </Field>
          <Field id={`${id}-email`} label="Email" hint="Your receipt goes here.">
            <Input id={`${id}-email`} name="email" type="email" autoComplete="email" />
          </Field>
          <Field id={`${id}-phone`} label="Phone">
            <Input id={`${id}-phone`} name="phone" type="tel" autoComplete="tel" />
          </Field>
        </fieldset>

        {hasPhysical ? (
          <fieldset className="grid gap-6 rounded-panel bg-kq-white p-6 shadow-chunk sm:grid-cols-2 sm:p-8">
            <legend className="sr-only">Delivery address</legend>
            <h2 className="font-brand text-h3 font-bold text-kq-navy sm:col-span-2">Delivery address</h2>
            <Field id={`${id}-addr`} label="Street address" className="sm:col-span-2">
              <Textarea id={`${id}-addr`} name="address" autoComplete="street-address" className="min-h-24" />
            </Field>
            <Field id={`${id}-city`} label="City or town">
              <Input id={`${id}-city`} name="city" autoComplete="address-level2" />
            </Field>
            <Field id={`${id}-state`} label="State">
              <Input id={`${id}-state`} name="state" autoComplete="address-level1" />
            </Field>
            {SHOW_PLACEHOLDERS ? (
              <p className="rounded-xl border-2 border-dashed border-kq-navy/25 px-4 py-3 text-sm font-medium text-kq-ink/65 sm:col-span-2">
                TODO(owner): delivery zones, fees and times. The fee will show here before payment.
              </p>
            ) : null}
          </fieldset>
        ) : null}

        <div>
          <Button
            type="submit"
            variant="buy"
            size="lg"
            disabled
            icon={<Lock className="size-5" />}
            className="w-full sm:w-auto"
          >
            Pay with Flutterwave
          </Button>
          <p id={`${id}-soon`} className="mt-3 text-small font-medium text-kq-ink/65">
            Checkout opens when the shop launches. You&apos;ll pay on Flutterwave&apos;s secure page, then come straight
            back here.{" "}
            <Link href="/how-to-order" className="font-semibold underline underline-offset-4">
              How ordering works
            </Link>
          </p>
        </div>
      </form>

      <OrderSummary subtotalMinor={subtotalMinor}>
        <ul className="space-y-2 border-t border-kq-cream/15 pt-4 text-sm">
          {rows.map((r) => (
            <li key={r.slug} className="flex justify-between gap-3">
              <span>
                {r.product.name} {r.qty > 1 ? `× ${r.qty}` : ""}
              </span>
            </li>
          ))}
        </ul>
      </OrderSummary>
    </div>
  );
}
