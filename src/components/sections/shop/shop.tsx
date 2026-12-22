import { Check } from "lucide-react";

import { Button, ButtonLink } from "@/components/ui/button";
import { Eyebrow } from "@/components/ui/eyebrow";
import { Burst } from "@/components/ui/glyphs";
import { SHOP_PRODUCTS, type ShopProduct } from "@/content/products";
import { cn } from "@/lib/cn";
import { formatMoney } from "@/lib/money";
import { ProductVisual } from "./product-visual";
import { ShopMotion } from "./shop-motion";

const STAGE: Record<ShopProduct["visual"], string> = {
  "tuck-box": "bg-kq-blue-100",
  "tod-digital": "bg-kq-navy",
  "match-digital": "bg-heritage-deep",
  bundle: "bg-kq-coral",
};

const KIND_LABEL: Record<ShopProduct["kind"], string> = {
  physical: "Physical deck",
  digital: "Instant e-version",
  bundle: "Bundle",
};

function PriceSticker({ priceMinor }: { priceMinor: number | null }) {
  return (
    <div className="absolute -top-3 -right-3 w-24 rotate-12 transition-transform duration-500 ease-[var(--ease-pop)] group-hover:rotate-[24deg]">
      <Burst className="w-full text-kq-sun drop-shadow-[0_4px_0_var(--color-kq-navy)]" />
      <span className="absolute inset-0 grid place-items-center text-center font-poster text-lg leading-none text-kq-navy">
        {priceMinor === null ? "Soon" : formatMoney(priceMinor, "NGN")}
      </span>
    </div>
  );
}

/** Homepage §7, the shop preview (design-system §9.7). Real checkout comes in the shop phase. */
export function Shop() {
  return (
    <ShopMotion
      id="shop"
      aria-labelledby="shop-title"
      className="relative isolate scroll-mt-20 overflow-hidden bg-kq-blue"
    >
      <div
        aria-hidden
        className="absolute inset-0 -z-10 bg-[radial-gradient(50%_40%_at_80%_10%,rgb(255_255_255/0.35),transparent_70%)]"
      />
      <div className="mx-auto max-w-[80rem] px-5 py-[clamp(5rem,10vw,8rem)] lg:px-10">
        <div className="flex flex-wrap items-end justify-between gap-6">
          <div>
            <Eyebrow className="text-kq-navy" dot="bg-kq-coral">
              The shop
            </Eyebrow>
            <h2 id="shop-title" className="mt-4 max-w-2xl font-brand text-h2 font-bold text-balance text-kq-navy">
              Take the quest <span className="text-kq-white [text-shadow:0_4px_0_var(--color-kq-navy)]">home.</span>
            </h2>
          </div>
          <p className="max-w-sm text-body font-medium text-kq-navy/85">
            Hold the real deck in your hands, or play the e-versions on your phone and TV tonight.
          </p>
        </div>

        <ul data-shop-grid className="mt-12 grid gap-6 sm:grid-cols-2 xl:grid-cols-4">
          {SHOP_PRODUCTS.map((p) => (
            <li key={p.slug} data-shop-item>
              <article className="group relative flex h-full flex-col rounded-panel bg-kq-white shadow-chunk">
                <PriceSticker priceMinor={p.priceMinor} />
                <div className={cn("grid h-60 place-items-center overflow-hidden rounded-t-panel", STAGE[p.visual])}>
                  <ProductVisual visual={p.visual} />
                </div>
                <div className="flex flex-1 flex-col p-6">
                  <p className="font-brand text-eyebrow font-semibold text-kq-coral-700 uppercase">
                    {KIND_LABEL[p.kind]}
                  </p>
                  <h3 className="mt-1.5 font-brand text-xl font-bold text-kq-navy">{p.name}</h3>
                  <p className="mt-1.5 text-small font-medium text-kq-ink/75">{p.tagline}</p>
                  <ul className="mt-4 space-y-1.5">
                    {p.features.map((f) => (
                      <li key={f} className="flex gap-2 text-small font-medium text-kq-ink/85">
                        <Check className="mt-0.5 size-4 shrink-0 text-kq-blue-700" aria-hidden />
                        {f}
                      </li>
                    ))}
                  </ul>
                  <div className="mt-auto pt-6">
                    {p.priceMinor === null ? (
                      <Button variant="buy" className="w-full" disabled>
                        Coming soon
                      </Button>
                    ) : (
                      <ButtonLink href={`/shop/${p.slug}`} variant="buy" className="w-full">
                        Add to cart
                      </ButtonLink>
                    )}
                  </div>
                </div>
              </article>
            </li>
          ))}
        </ul>
      </div>
    </ShopMotion>
  );
}
