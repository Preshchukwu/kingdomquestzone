import { ArrowRight, Check } from "lucide-react";
import Link from "next/link";

import { ProductVisual } from "@/components/sections/shop/product-visual";
import { Burst } from "@/components/ui/glyphs";
import { KIND_LABEL, type ShopProduct } from "@/content/products";
import { cn } from "@/lib/cn";
import { formatMoney } from "@/lib/money";

export const PRODUCT_STAGE: Record<ShopProduct["visual"], string> = {
  "tuck-box": "bg-kq-blue-100",
  "tod-digital": "bg-kq-navy",
  "match-digital": "bg-heritage-deep",
  bundle: "bg-kq-coral",
};

export function PriceSticker({ priceMinor, className }: { priceMinor: number | null; className?: string }) {
  return (
    <div
      className={cn(
        "absolute -top-3 -right-3 w-24 rotate-12 transition-transform duration-500 ease-[var(--ease-pop)] group-hover:rotate-[24deg]",
        className,
      )}
    >
      <Burst className="w-full text-kq-sun drop-shadow-[0_4px_0_var(--color-kq-navy)]" />
      <span className="absolute inset-0 grid place-items-center text-center font-poster text-lg leading-none text-kq-navy">
        {priceMinor === null ? "Soon" : formatMoney(priceMinor, "NGN")}
      </span>
    </div>
  );
}

/** Product tile (homepage shop + /shop). The whole card links to the product page. */
export function ProductCard({ product: p, headingLevel = 3 }: { product: ShopProduct; headingLevel?: 2 | 3 }) {
  const H = headingLevel === 2 ? "h2" : "h3";
  return (
    <article className="group relative flex h-full flex-col rounded-panel bg-kq-white shadow-chunk transition-transform duration-300 has-[a:hover]:-translate-y-1 motion-reduce:transition-none">
      <PriceSticker priceMinor={p.priceMinor} />
      <div className={cn("grid h-60 place-items-center overflow-hidden rounded-t-panel", PRODUCT_STAGE[p.visual])}>
        <ProductVisual visual={p.visual} />
      </div>
      <div className="flex flex-1 flex-col p-6">
        <p className="font-brand text-eyebrow font-semibold text-kq-coral-700 uppercase">{KIND_LABEL[p.kind]}</p>
        <H className="mt-1.5 font-brand text-xl font-bold text-kq-navy">
          {/* Stretched link: the whole card is clickable, but only one link is announced. */}
          <Link
            href={`/shop/${p.slug}`}
            className="after:absolute after:inset-0 after:rounded-panel focus-visible:outline-none focus-visible:after:outline-3 focus-visible:after:outline-offset-4 focus-visible:after:outline-kq-sun"
          >
            {p.name}
          </Link>
        </H>
        <p className="mt-1.5 text-small font-medium text-kq-ink/75">{p.tagline}</p>
        <ul className="mt-4 space-y-1.5">
          {p.features.map((f) => (
            <li key={f} className="flex gap-2 text-small font-medium text-kq-ink/85">
              <Check className="mt-0.5 size-4 shrink-0 text-kq-blue-700" aria-hidden />
              {f}
            </li>
          ))}
        </ul>
        <p className="mt-auto flex items-center gap-2 pt-6 font-brand font-semibold text-kq-blue-700" aria-hidden>
          {p.priceMinor === null ? "Coming soon · See details" : "View details"}
          <ArrowRight className="size-4 transition-transform group-hover:translate-x-1 motion-reduce:transition-none" />
        </p>
      </div>
    </article>
  );
}
