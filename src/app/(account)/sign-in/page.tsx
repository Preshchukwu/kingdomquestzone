import type { Metadata } from "next";
import { Suspense } from "react";

import { SignInForm, SignInFormFallback } from "@/components/forms/sign-in-form";
import { KqCard } from "@/components/ui/kq-card";

export const metadata: Metadata = { title: "Sign in", robots: { index: false } };

export default function SignInPage() {
  return (
    <section aria-labelledby="page-title" className="relative isolate overflow-hidden bg-kq-blue">
      <div aria-hidden className="pointer-events-none absolute inset-0 -z-10 hidden lg:block">
        <KqCard variant="back" className="absolute top-40 -left-10 w-56 -rotate-12 opacity-90" />
        <KqCard variant="back" className="absolute -right-8 bottom-16 w-56 rotate-12 opacity-90" />
      </div>
      <div className="mx-auto max-w-md px-5 pt-32 pb-20 sm:pt-36">
        <h1 id="page-title" className="text-center font-brand text-h1 font-bold text-kq-navy">
          Welcome back.
        </h1>
        <p className="mt-3 mb-8 text-center text-lead font-medium text-kq-navy/80">
          Sign in to play your games and see your orders.
        </p>
        <Suspense fallback={<SignInFormFallback />}>
          <SignInForm />
        </Suspense>
        <p className="mt-6 text-center text-small font-medium text-kq-navy/75">
          New here? Signing in creates your account automatically.
        </p>
      </div>
    </section>
  );
}
