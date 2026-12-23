"use client";

import { usePathname } from "next/navigation";
import { useEffect } from "react";

import { rememberPage } from "@/lib/last-page";

/** Records each site page the visitor views (see lib/last-page). Renders nothing. */
export function RememberPage() {
  const pathname = usePathname();
  useEffect(() => {
    rememberPage(pathname + window.location.search);
  }, [pathname]);
  return null;
}
