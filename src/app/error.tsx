"use client";

import { Button } from "@/components/ui/button";

export default function ErrorPage({ reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return (
    <main id="main" className="grid min-h-dvh place-items-center bg-kq-cream px-5 py-20 text-center">
      <div className="flex max-w-md flex-col items-center gap-6">
        <h1 className="font-brand text-h2 font-bold text-kq-navy">Something went wrong.</h1>
        <p className="text-lead text-kq-ink/80">
          Please try again. If it keeps happening, reach us on Instagram @kingdomquestzone.
        </p>
        <Button onClick={reset} size="lg">
          Try again
        </Button>
      </div>
    </main>
  );
}
