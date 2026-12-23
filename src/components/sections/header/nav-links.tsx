"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

import { NAV } from "@/content/site";
import { cn } from "@/lib/cn";

/** True when `href` is the current page or a parent of it ("/shop" is active on "/shop/deck"). */
export function isActive(pathname: string, href: string): boolean {
  if (href === "/") return pathname === "/";
  return pathname === href || pathname.startsWith(`${href}/`);
}

/** Desktop page links with the current page marked (aria-current + underline). */
export function NavLinks({ className }: { className?: string }) {
  const pathname = usePathname();
  return (
    <ul className={cn("items-center gap-1 font-brand font-medium text-kq-navy", className)}>
      {NAV.map((item) => {
        const active = isActive(pathname, item.href);
        return (
          <li key={item.href}>
            <Link
              href={item.href}
              aria-current={active ? "page" : undefined}
              className={cn(
                "relative rounded-pill px-3 py-2 transition-colors hover:bg-kq-blue-100",
                active && "bg-kq-blue-100 font-semibold text-kq-blue-700",
              )}
            >
              {item.label}
            </Link>
          </li>
        );
      })}
    </ul>
  );
}
