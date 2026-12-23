import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ChevronRight, Check, Gamepad2, Package, Smartphone } from "lucide-react";

import { ProductVisual } from "@/components/sections/shop/product-visual";
import { AddToCart } from "@/components/shop/add-to-cart";
import { PRODUCT_STAGE, ProductCard } from "@/components/shop/product-card";
import { ButtonLink } from "@/components/ui/button";
import { Section } from "@/components/ui/section";
import { findProduct, KIND_LABEL, SHOP_PRODUCTS } from "@/content/products";
import { cn } from "@/lib/cn";
import { formatMoney } from "@/lib/money";

export function generateStaticParams() {
  return SHOP_PRODUCTS.map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const product = findProduct((await params).slug);
  return product ? { title: product.name, description: product.tagline } : {};
}

export default async function ProductPage({ params }: { params: Promise<{ slug: string }> }) {
  const product = findProduct((await params).slug);
  if (!product) notFound();
  const others = SHOP_PRODUCTS.filter((p) => p.slug !== product.slug).slice(0, 3);
  const physical = product.kind !== "digital";

  return (
    <>
      <section aria-labelledby="product-title" className="bg-kq-cream">
        <div className="mx-auto max-w-[80rem] px-5 pt-28 pb-16 sm:pt-32 lg:px-10 lg:pb-24">
          <nav aria-label="Breadcrumb" className="mb-8">
            <ol className="flex flex-wrap items-center gap-1.5 font-brand text-sm font-semibold text-kq-ink/60">
              <li>
                <Link href="/shop" className="hover:text-kq-navy">
                  Shop
                </Link>
              </li>
              <li aria-hidden>
                <ChevronRight className="size-4" />
              </li>
              <li aria-current="page" className="text-kq-navy">
                {product.name}
              </li>
            </ol>
          </nav>

          <div className="grid gap-10 lg:grid-cols-2 lg:gap-16">
            <div
              className={cn(
                "grid aspect-square place-items-center overflow-hidden rounded-panel shadow-chunk sm:aspect-[4/3] lg:aspect-square",
                PRODUCT_STAGE[product.visual],
              )}
            >
              <div className="scale-125 sm:scale-150">
                <ProductVisual visual={product.visual} />
              </div>
            </div>

            <div>
              <p className="font-brand text-eyebrow font-semibold text-kq-coral-700 uppercase">
                {KIND_LABEL[product.kind]}
              </p>
              <h1 id="product-title" className="mt-2 font-brand text-h1 font-bold text-balance text-kq-navy">
                {product.name}
              </h1>
              <p className="mt-3 text-lead font-semibold text-kq-ink/80">{product.tagline}</p>
              <p className="mt-6 font-poster text-4xl text-kq-navy">
                {product.priceMinor === null ? "Price coming soon" : formatMoney(product.priceMinor, "NGN")}
              </p>
              <p className="mt-5 text-body font-medium text-kq-ink/80">{product.description}</p>

              <div className="mt-8">
                <AddToCart product={product} />
              </div>
              {product.game ? (
                <Link
                  href={`/games/${product.game}#demo`}
                  className="mt-5 inline-flex min-h-11 items-center gap-2 font-brand font-semibold text-kq-blue-700 hover:text-kq-navy"
                >
                  <Gamepad2 className="size-5" aria-hidden /> Try the free demo first
                </Link>
              ) : null}

              <div className="mt-10 grid gap-6 sm:grid-cols-2">
                <div>
                  <h2 className="font-brand text-lg font-bold text-kq-navy">What you get</h2>
                  <ul className="mt-3 space-y-2">
                    {product.included.map((item) => (
                      <li key={item} className="flex gap-2 text-body font-medium text-kq-ink/85">
                        <Check className="mt-1 size-4 shrink-0 text-kq-blue-700" aria-hidden />
                        {item}
                      </li>
                    ))}
                  </ul>
                </div>
                <dl className="rounded-card bg-kq-white p-5 shadow-chunk-sm">
                  {product.facts.map((f) => (
                    <div
                      key={f.label}
                      className="flex justify-between gap-4 border-b border-kq-navy/10 py-2.5 last:border-0"
                    >
                      <dt className="font-brand text-sm font-semibold text-kq-ink/60">{f.label}</dt>
                      <dd className="text-right text-sm font-semibold text-kq-navy">{f.value}</dd>
                    </div>
                  ))}
                </dl>
              </div>

              <div className="mt-8 flex gap-3 rounded-card bg-kq-blue-100 p-5">
                {physical ? (
                  <Package className="size-6 shrink-0 text-kq-blue-700" aria-hidden />
                ) : (
                  <Smartphone className="size-6 shrink-0 text-kq-blue-700" aria-hidden />
                )}
                <p className="text-small font-medium text-kq-navy">
                  {physical
                    ? "The deck is delivered to your address. Any e-versions in this order unlock on your account right after payment."
                    : "No download or app store: after payment, sign in with your email and play in your browser. Add it to your Home screen to open it like an app."}{" "}
                  <Link href="/how-to-order" className="font-semibold underline underline-offset-4">
                    How ordering works
                  </Link>
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      <Section tone="white" id="more" eyebrow="You might also like" title="More from the quest.">
        <ul className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {others.map((p) => (
            <li key={p.slug}>
              <ProductCard product={p} />
            </li>
          ))}
        </ul>
        <div className="mt-10">
          <ButtonLink href="/shop" variant="secondary">
            See all products
          </ButtonLink>
        </div>
      </Section>
    </>
  );
}
