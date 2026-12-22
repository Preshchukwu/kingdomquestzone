import { Book } from "@/components/sections/book/book";
import { MeetTheCards } from "@/components/sections/cards/meet-the-cards";
import { Flow } from "@/components/sections/flow/flow";
import { SiteFooter } from "@/components/sections/footer/site-footer";
import { Hero } from "@/components/sections/hero/hero";
import { MerryHeart } from "@/components/sections/merry-heart/merry-heart";
import { Plan } from "@/components/sections/planner/plan";
import { Play } from "@/components/sections/play/play";
import { Proof } from "@/components/sections/proof/proof";
import { Shop } from "@/components/sections/shop/shop";
import { SiteHeader } from "@/components/sections/site-header";
import { Marquee } from "@/components/ui/marquee";
import { CARD_TYPES } from "@/content/card-types";

/**
 * Homepage, "The Quest" (design-system §9), 2D version. Draft copy throughout: TODO(owner) approve.
 * Not yet built: preloader (§0), lazy 3D layer, Rive knight, easter eggs.
 */
const MARQUEE_ITEMS = [...CARD_TYPES.map((c) => c.name), "Kingdom Match"];

export default function HomePage() {
  return (
    <>
      <SiteHeader />
      <main id="main" className="overflow-x-clip">
        <Hero />
        <Marquee items={MARQUEE_ITEMS} tone="navy" tilted className="relative z-10 -mt-6" />
        <MerryHeart />
        <Flow />
        <MeetTheCards />
        <Play />
        <Plan />
        <Shop />
        <Proof />
        <Book />
      </main>
      <SiteFooter />
    </>
  );
}
