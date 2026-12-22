import { ButtonLink } from "@/components/ui/button";
import { KqCard } from "@/components/ui/kq-card";

export default function NotFound() {
  return (
    <main id="main" className="grid min-h-dvh place-items-center bg-kq-blue px-5 py-20 text-center">
      <div className="flex flex-col items-center gap-8">
        <KqCard variant="dare" className="w-44 rotate-[-6deg]">
          Find your way back home, like the prodigal son.
        </KqCard>
        <h1 className="font-brand text-h2 font-bold text-kq-navy">This page wandered off.</h1>
        <ButtonLink href="/" variant="secondary" size="lg">
          Back to the homepage
        </ButtonLink>
      </div>
    </main>
  );
}
