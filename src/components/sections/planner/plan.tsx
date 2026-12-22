import { Eyebrow } from "@/components/ui/eyebrow";
import { PatternBand } from "@/components/ui/pattern-band";
import { PartyPlanner } from "./party-planner";

/** Homepage §6, "Plan your party" (design-system §9.6). */
export function Plan() {
  return (
    <section id="plan" aria-labelledby="plan-title" className="relative scroll-mt-20 bg-kq-cream">
      <PatternBand variant="zigzag" className="bg-heritage-indigo" height={40} />
      <div className="mx-auto max-w-[80rem] px-5 py-[clamp(5rem,10vw,8rem)] lg:px-10">
        <Eyebrow className="text-kq-coral-700" dot="bg-kq-coral">
          Plan your party
        </Eyebrow>
        <h2 id="plan-title" className="mt-4 max-w-2xl font-brand text-h2 font-bold text-balance text-kq-navy">
          What are we playing <span className="text-kq-blue-700">at yours?</span>
        </h2>
        <p className="mt-4 max-w-xl text-lead font-medium text-kq-ink/80">
          Slide to your guest count and see how the night shapes up. Then send it to us in one tap.
        </p>
        <div className="mt-10">
          <PartyPlanner />
        </div>
      </div>
    </section>
  );
}
