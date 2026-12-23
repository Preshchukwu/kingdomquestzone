"use client";

import { Check, ShoppingBag } from "lucide-react";
import { useState } from "react";

import { Button, ButtonLink } from "@/components/ui/button";
import type { ShopProduct } from "@/content/products";
import { cartStore, useCart } from "@/stores/cart";

/** Add-to-cart for the product page. Disabled until the product has a confirmed price. */
export function AddToCart({ product }: { product: ShopProduct }) {
  const inCart = useCart((s) => s.lines.some((l) => l.slug === product.slug));
  const [added, setAdded] = useState(false);

  if (product.priceMinor === null) {
    return (
      <div>
        <Button variant="buy" size="lg" disabled className="w-full sm:w-auto">
          Coming soon
        </Button>
        <p className="mt-3 text-small font-medium text-kq-ink/65">
          We&apos;re getting this ready. Follow @kingdomquestzone to hear the moment it launches.
        </p>
      </div>
    );
  }

  if (inCart && product.kind !== "physical") {
    return (
      <ButtonLink href="/cart" variant="secondary" size="lg" icon={<Check className="size-5" />}>
        In your cart
      </ButtonLink>
    );
  }

  return (
    <div className="flex flex-wrap items-center gap-3">
      <Button
        variant="buy"
        size="lg"
        icon={<ShoppingBag className="size-5" />}
        onClick={() => {
          cartStore.getState().add(product.slug);
          setAdded(true);
        }}
      >
        Add to cart
      </Button>
      {added ? (
        <ButtonLink href="/cart" variant="ghost" size="lg">
          View cart
        </ButtonLink>
      ) : null}
      <p className="sr-only" aria-live="polite">
        {added ? `${product.name} added to your cart.` : ""}
      </p>
    </div>
  );
}
