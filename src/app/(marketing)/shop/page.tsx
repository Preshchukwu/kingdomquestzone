import type { Metadata } from "next";
import { Package, ShieldCheck, Smartphone } from "lucide-react";

import { ProductCard } from "@/components/shop/product-card";
import { ButtonLink } from "@/components/ui/button";
import { PageHero } from "@/components/ui/page-hero";
import { Section } from "@/components/ui/section";
import { TuckBox } from "@/components/ui/tuck-box";
import { SHOP_PRODUCTS } from "@/content/products";

export const metadata: Metadata = {
  title: "Shop",
  description:
    "Buy Truth or Dare: Spirit Quest (physical deck or e-version) and Kingdom Match. Pay securely with Flutterwave.",
};

const PROMISES = [
  { icon: Package, title: "Physical deck", body: "The 40-card Spirit Quest deck in its tuck box, delivered to you." },
  {
    icon: Smartphone,
    title: "Play the e-versions instantly",
    body: "Pay, sign in with your email and play on any phone or TV browser.",
  },
  { icon: ShieldCheck, title: "Secure checkout", body: "Pay with card, bank transfer or USSD through Flutterwave." },
] as const;

export default function ShopPage() {
  return (
    <>
      <PageHero
        eyebrow="The shop"
        title={
          <>
            Take the quest <span className="text-kq-white [text-shadow:0_4px_0_var(--color-kq-navy)]">home.</span>
          </>
        }
        intro="Hold the real deck in your hands, or play the e-versions on your phone and TV tonight. Buy once, keep them forever."
        aside={<TuckBox className="mx-auto w-48 sm:w-56" />}
      >
        <ButtonLink href="/how-to-order" variant="secondary">
          How ordering works
        </ButtonLink>
      </PageHero>

      <Section id="products" eyebrow="All products" title="Pick your game night.">
        {/* TODO(owner): prices. Until then every product shows "Soon" and cannot be added to the cart. */}
        <ul className="grid gap-6 sm:grid-cols-2 xl:grid-cols-4">
          {SHOP_PRODUCTS.map((p) => (
            <li key={p.slug}>
              <ProductCard product={p} />
            </li>
          ))}
        </ul>
      </Section>

      <Section tone="navy" id="promise" eyebrow="Why shop with us" title="Simple, safe and quick.">
        <ul className="grid gap-5 md:grid-cols-3">
          {PROMISES.map(({ icon: Icon, title, body }) => (
            <li key={title} className="rounded-card bg-kq-navy-900 p-6">
              <span className="grid size-12 place-items-center rounded-2xl bg-kq-blue text-kq-navy">
                <Icon className="size-6" aria-hidden />
              </span>
              <h3 className="mt-4 font-brand text-h3 font-bold text-kq-white">{title}</h3>
              <p className="mt-2 text-body font-medium text-kq-cream/75">{body}</p>
            </li>
          ))}
        </ul>
      </Section>
    </>
  );
}
