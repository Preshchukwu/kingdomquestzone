import type { Metadata } from "next";

import { CheckoutView } from "@/components/shop/checkout-view";

export const metadata: Metadata = { title: "Checkout", robots: { index: false } };

export default function CheckoutPage() {
  return (
    <section aria-labelledby="page-title" className="min-h-[70vh] bg-kq-cream">
      <div className="mx-auto max-w-[80rem] px-5 pt-28 pb-20 sm:pt-32 lg:px-10">
        <h1 id="page-title" className="mb-8 font-brand text-h1 font-bold text-kq-navy">
          Checkout
        </h1>
        <CheckoutView />
      </div>
    </section>
  );
}
