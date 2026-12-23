import type { ReactNode } from "react";

/** Full-screen game layout: no site header/footer, so the board gets the whole screen. */
export default function GameLayout({ children }: { children: ReactNode }) {
  return (
    <main id="main" className="min-h-dvh bg-kq-navy-900 text-kq-cream">
      {children}
    </main>
  );
}
