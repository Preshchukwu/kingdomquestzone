import { ProductCard } from "@/components/shop/product-card";
import { ButtonLink } from "@/components/ui/button";
import { Eyebrow } from "@/components/ui/eyebrow";
import { SHOP_PRODUCTS } from "@/content/products";
import { ShopMotion } from "./shop-motion";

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
              <ProductCard product={p} />
            </li>
          ))}
        </ul>
        <div className="mt-10 flex flex-wrap gap-3">
          <ButtonLink href="/shop" variant="secondary" size="lg">
            Visit the shop
          </ButtonLink>
          <ButtonLink href="/how-to-order" variant="ghost" size="lg">
            How ordering works
          </ButtonLink>
        </div>
      </div>
    </ShopMotion>
  );
}
