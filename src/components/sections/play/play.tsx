import { Eyebrow } from "@/components/ui/eyebrow";
import { PlayTabs } from "./play-tabs";

/** Homepage §5, "Play right here" (design-system §9.5). Continues the navy of Meet the Cards. */
export function Play() {
  return (
    <section
      id="play"
      aria-labelledby="play-title"
      className="relative isolate scroll-mt-20 bg-kq-navy-900 pt-[clamp(4rem,8vw,6rem)] pb-[clamp(5rem,12vw,9rem)] text-kq-cream"
    >
      <div
        aria-hidden
        className="absolute inset-0 -z-10 bg-[radial-gradient(45%_40%_at_20%_30%,rgb(0_163_255/0.16),transparent_70%),radial-gradient(40%_40%_at_85%_80%,rgb(240_100_63/0.12),transparent_70%)]"
      />
      <div className="mx-auto max-w-[80rem] px-5 lg:px-10">
        <Eyebrow className="text-kq-sky" dot="bg-kq-coral">
          Try it now, free
        </Eyebrow>
        <h2 id="play-title" className="mt-4 font-brand text-h2 font-bold">
          Play right <span className="text-kq-sun">here.</span>
        </h2>
        <p className="mt-4 max-w-xl text-lead font-medium text-kq-cream/80">
          No download, no sign-up. A taste of both games, straight from your phone.
        </p>
        <div className="mt-10">
          <PlayTabs />
        </div>
      </div>
    </section>
  );
}
