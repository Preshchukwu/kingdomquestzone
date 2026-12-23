"use client";

import { Minus, Plus, ShoppingBag, Trash2 } from "lucide-react";
import Link from "next/link";
import type { ReactNode } from "react";

import { ProductVisual } from "@/components/sections/shop/product-visual";
import { ButtonLink } from "@/components/ui/button";
import { findProduct, KIND_LABEL, type ShopProduct } from "@/content/products";
import { cn } from "@/lib/cn";
import { formatMoney, sumMinor } from "@/lib/money";
import { SHOW_PLACEHOLDERS } from "@/lib/placeholders";
import { cartStore, useCart, type CartLine } from "@/stores/cart";
import { PRODUCT_STAGE } from "./product-card";

type Row = CartLine & { product: ShopProduct };

export function useCartRows() {
  const lines = useCart((s) => s.lines);
  const hydrated = useCart((s) => s.hydrated);
  const rows: Row[] = lines.flatMap((l) => {
    const product = findProduct(l.slug);
    return product ? [{ ...l, product }] : [];
  });
  const priced = rows.every((r) => r.product.priceMinor !== null);
  const subtotalMinor = priced ? sumMinor(rows.map((r) => (r.product.priceMinor ?? 0) * r.qty)) : null;
  return { rows, hydrated, subtotalMinor };
}

/** Display-only prices: the server re-prices everything at checkout. */
export function OrderSummary({ subtotalMinor, children }: { subtotalMinor: number | null; children?: ReactNode }) {
  return (
    <div className="rounded-panel bg-kq-navy p-6 text-kq-cream sm:p-8">
      <h2 className="font-brand text-h3 font-bold text-kq-white">Order summary</h2>
      <dl className="mt-5 space-y-3 text-body font-medium">
        <div className="flex justify-between">
          <dt>Subtotal</dt>
          <dd className="font-semibold text-kq-white">
            {subtotalMinor === null ? "Prices coming soon" : formatMoney(subtotalMinor, "NGN")}
          </dd>
        </div>
        <div className="flex justify-between text-kq-cream/70">
          <dt>Delivery</dt>
          <dd>Worked out at checkout</dd>
        </div>
      </dl>
      {children ? <div className="mt-6">{children}</div> : null}
      <p className="mt-5 text-sm text-kq-cream/60">Secure payment with Flutterwave: card, bank transfer or USSD.</p>
    </div>
  );
}

export function CartView() {
  const { rows, hydrated, subtotalMinor } = useCartRows();

  if (!hydrated) return <div className="h-72 rounded-panel bg-kq-white/60" aria-hidden />;

  if (rows.length === 0) {
    return (
      <div className="rounded-panel bg-kq-white p-10 text-center shadow-chunk sm:p-16">
        <ShoppingBag className="mx-auto size-14 text-kq-blue" aria-hidden />
        <h2 className="mt-5 font-brand text-h2 font-bold text-kq-navy">Your cart is empty.</h2>
        <p className="mx-auto mt-3 max-w-md text-lead font-medium text-kq-ink/70">
          The quest awaits. Pick a deck for the table or a game for the screen.
        </p>
        <div className="mt-8 flex flex-wrap justify-center gap-3">
          <ButtonLink href="/shop" variant="buy" size="lg">
            Go to the shop
          </ButtonLink>
          <ButtonLink href="/games" variant="ghost" size="lg">
            Try the free demos
          </ButtonLink>
        </div>
        {SHOW_PLACEHOLDERS ? (
          <button
            type="button"
            onClick={() => {
              cartStore.getState().add("spirit-quest-deck");
              cartStore.getState().add("kingdom-match-digital");
            }}
            className="mt-8 rounded-pill border-2 border-dashed border-kq-navy/30 px-4 py-2 text-sm font-semibold text-kq-ink/65 hover:border-kq-navy"
          >
            Preview only: fill the cart with sample items
          </button>
        ) : null}
      </div>
    );
  }

  return (
    <div className="grid items-start gap-8 lg:grid-cols-[1fr_24rem]">
      <ul className="divide-y divide-kq-navy/10 rounded-panel bg-kq-white shadow-chunk">
        {rows.map(({ slug, qty, product }) => (
          <li key={slug} className="flex gap-4 p-5 sm:gap-6 sm:p-6">
            <div
              className={cn(
                "grid size-24 shrink-0 place-items-center overflow-hidden rounded-2xl sm:size-28",
                PRODUCT_STAGE[product.visual],
              )}
            >
              <div className="scale-[0.45]">
                <ProductVisual visual={product.visual} />
              </div>
            </div>
            <div className="flex min-w-0 flex-1 flex-col">
              <p className="font-brand text-xs font-semibold text-kq-coral-700 uppercase">{KIND_LABEL[product.kind]}</p>
              <Link href={`/shop/${slug}`} className="font-brand text-lg font-bold text-kq-navy hover:text-kq-blue-700">
                {product.name}
              </Link>
              <p className="mt-0.5 font-semibold text-kq-ink/75">
                {product.priceMinor === null ? "Price coming soon" : formatMoney(product.priceMinor * qty, "NGN")}
              </p>
              <div className="mt-auto flex items-center justify-between gap-3 pt-3">
                {product.kind === "digital" ? (
                  <span className="text-sm font-medium text-kq-ink/60">One per account</span>
                ) : (
                  <div
                    className="flex items-center rounded-pill border-2 border-kq-navy/20"
                    role="group"
                    aria-label={`Quantity of ${product.name}`}
                  >
                    <button
                      type="button"
                      onClick={() => cartStore.getState().setQty(slug, qty - 1)}
                      disabled={qty <= 1}
                      aria-label="Decrease quantity"
                      className="grid size-10 place-items-center rounded-full text-kq-navy hover:bg-kq-blue-100 disabled:opacity-40"
                    >
                      <Minus className="size-4" aria-hidden />
                    </button>
                    <span className="w-8 text-center font-brand font-bold text-kq-navy tabular-nums" aria-live="polite">
                      {qty}
                    </span>
                    <button
                      type="button"
                      onClick={() => cartStore.getState().setQty(slug, qty + 1)}
                      aria-label="Increase quantity"
                      className="grid size-10 place-items-center rounded-full text-kq-navy hover:bg-kq-blue-100"
                    >
                      <Plus className="size-4" aria-hidden />
                    </button>
                  </div>
                )}
                <button
                  type="button"
                  onClick={() => cartStore.getState().remove(slug)}
                  className="flex min-h-10 items-center gap-1.5 rounded-pill px-3 text-sm font-semibold text-kq-coral-700 hover:bg-kq-coral/10"
                >
                  <Trash2 className="size-4" aria-hidden /> Remove
                </button>
              </div>
            </div>
          </li>
        ))}
      </ul>
      <OrderSummary subtotalMinor={subtotalMinor}>
        <ButtonLink href="/checkout" variant="buy" size="lg" className="w-full">
          Checkout
        </ButtonLink>
      </OrderSummary>
    </div>
  );
}
