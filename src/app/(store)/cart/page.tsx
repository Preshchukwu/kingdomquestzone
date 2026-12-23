import type { Metadata } from "next";

import { CartView } from "@/components/shop/cart-view";

export const metadata: Metadata = { title: "Your cart", robots: { index: false } };

export default function CartPage() {
  return (
    <section aria-labelledby="page-title" className="min-h-[70vh] bg-kq-cream">
      <div className="mx-auto max-w-[80rem] px-5 pt-28 pb-20 sm:pt-32 lg:px-10">
        <h1 id="page-title" className="mb-8 font-brand text-h1 font-bold text-kq-navy">
          Your cart
        </h1>
        <CartView />
      </div>
    </section>
  );
}
