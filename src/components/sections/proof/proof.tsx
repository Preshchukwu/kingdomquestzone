import { Quote } from "lucide-react";

import { Eyebrow } from "@/components/ui/eyebrow";
import { StatTile } from "@/components/ui/stat-tile";
import { STATS, TESTIMONIALS } from "@/content/proof";
import { SHOW_PLACEHOLDERS } from "@/lib/placeholders";

/**
 * Homepage §8, Proof (design-system §9.8): REAL DATA ONLY.
 * Renders nothing on production until src/content/proof.ts has real stats or testimonials.
 * In development/preview it shows clearly marked TODO(content) slots so the layout can be reviewed.
 */
export function Proof() {
  const hasReal = STATS.length > 0 || TESTIMONIALS.length > 0;
  if (!hasReal && !SHOW_PLACEHOLDERS) return null;

  return (
    <section id="proof" aria-labelledby="proof-title" className="scroll-mt-20 bg-kq-cream">
      <div className="mx-auto max-w-[80rem] px-5 py-[clamp(5rem,10vw,8rem)] lg:px-10">
        <Eyebrow className="text-kq-blue-700" dot="bg-kq-blue">
          Proof of joy
        </Eyebrow>
        <h2 id="proof-title" className="mt-4 font-brand text-h2 font-bold text-kq-navy">
          Parties we&apos;ve <span className="text-kq-coral">lit up.</span>
        </h2>

        {hasReal ? (
          <>
            {STATS.length > 0 && (
              <div className="mt-12 grid gap-10 sm:grid-cols-3">
                {STATS.map((s) => (
                  <StatTile key={s.label} {...s} />
                ))}
              </div>
            )}
            {TESTIMONIALS.length > 0 && (
              <ul className="mt-14 flex snap-x snap-mandatory gap-6 overflow-x-auto pb-4 [scrollbar-width:thin]">
                {TESTIMONIALS.map((t, i) => (
                  <li
                    key={t.name}
                    className={`w-[min(85vw,24rem)] shrink-0 snap-start rounded-panel bg-kq-white p-7 shadow-chunk ${i % 2 ? "rotate-1" : "-rotate-1"}`}
                  >
                    <Quote className="size-7 text-kq-coral" aria-hidden />
                    <blockquote className="mt-3 text-lead font-medium text-kq-ink">{t.quote}</blockquote>
                    <p className="mt-5 font-brand font-semibold text-kq-navy">{t.name}</p>
                    <p className="text-small text-kq-ink/60">{t.context}</p>
                  </li>
                ))}
              </ul>
            )}
          </>
        ) : (
          <div
            data-placeholder="proof"
            className="mt-10 rounded-panel border-4 border-dashed border-kq-navy/25 bg-[repeating-linear-gradient(135deg,transparent_0_16px,rgb(0_163_255/0.06)_16px_32px)] p-8 text-center sm:p-12"
          >
            <p className="font-brand text-h3 font-bold text-kq-navy">TODO(content): real stats & testimonials</p>
            <p className="mx-auto mt-3 max-w-xl text-body font-medium text-kq-ink/70">
              Events hosted, players, cities, and quotes from hosts (with their permission). This whole section is
              hidden on the live site until the real numbers are in <code>src/content/proof.ts</code>.
            </p>
            <div className="mx-auto mt-8 grid max-w-2xl grid-cols-3 gap-4" aria-hidden>
              {["Events hosted", "Players", "Cities"].map((l) => (
                <div key={l} className="rounded-2xl bg-kq-white/70 p-4">
                  <p className="font-poster text-4xl text-kq-navy/30">—</p>
                  <p className="font-brand text-xs font-semibold text-kq-navy/50 uppercase">{l}</p>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
