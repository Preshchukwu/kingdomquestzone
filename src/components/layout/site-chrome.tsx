import type { ReactNode } from "react";

import { SiteFooter } from "@/components/sections/footer/site-footer";
import { SiteHeader } from "@/components/sections/site-header";
import { RememberPage } from "./remember-page";

/** Header + <main> + footer shared by every public route group. */
export function SiteChrome({ children }: { children: ReactNode }) {
  return (
    <>
      <SiteHeader />
      {/* overflow-x-clip: tilted bands may poke past the edge; clip (not hidden) keeps pins working. */}
      <main id="main" className="overflow-x-clip">
        {children}
      </main>
      <SiteFooter />
      <RememberPage />
    </>
  );
}
