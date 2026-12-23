"use client";

import { ShieldCheck } from "lucide-react";
import { useEffect, useRef } from "react";

import { SHOW_PLACEHOLDERS } from "@/lib/placeholders";
import { TURNSTILE_SITE_KEY } from "@/lib/public-config";

type TurnstileApi = {
  render: (el: HTMLElement, opts: Record<string, unknown>) => string;
  remove: (id: string) => void;
  reset: (id: string) => void;
};

declare global {
  interface Window {
    turnstile?: TurnstileApi;
  }
}

const SRC = "https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit";

function loadScript(): Promise<void> {
  if (window.turnstile) return Promise.resolve();
  const existing = document.querySelector<HTMLScriptElement>(`script[src="${SRC}"]`);
  return new Promise((resolve, reject) => {
    const s = existing ?? Object.assign(document.createElement("script"), { src: SRC, async: true, defer: true });
    s.addEventListener("load", () => resolve(), { once: true });
    s.addEventListener("error", () => reject(new Error("turnstile script failed")), { once: true });
    if (!existing) document.head.appendChild(s);
  });
}

/**
 * Cloudflare Turnstile widget (bot check on public forms, security.md). Reports a token, or ""
 * when it expires. `resetKey` changes re-issue a fresh challenge (after a failed submit).
 */
export function Turnstile({ onToken, resetKey = 0 }: { onToken: (token: string) => void; resetKey?: number }) {
  const box = useRef<HTMLDivElement>(null);
  const widget = useRef<string | null>(null);
  const cb = useRef(onToken);
  useEffect(() => {
    cb.current = onToken;
  }, [onToken]);

  useEffect(() => {
    if (!TURNSTILE_SITE_KEY || !box.current) return;
    let cancelled = false;
    const el = box.current;
    loadScript()
      .then(() => {
        if (cancelled || !window.turnstile) return;
        widget.current = window.turnstile.render(el, {
          sitekey: TURNSTILE_SITE_KEY,
          theme: "light",
          size: "flexible",
          callback: (t: string) => cb.current(t),
          "expired-callback": () => cb.current(""),
          "error-callback": () => cb.current(""),
        });
      })
      .catch(() => cb.current(""));
    return () => {
      cancelled = true;
      if (widget.current && window.turnstile) window.turnstile.remove(widget.current);
      widget.current = null;
    };
  }, []);

  useEffect(() => {
    if (resetKey > 0 && widget.current && window.turnstile) window.turnstile.reset(widget.current);
  }, [resetKey]);

  if (!TURNSTILE_SITE_KEY) {
    return SHOW_PLACEHOLDERS ? (
      <p className="flex items-center gap-2 rounded-xl border-2 border-dashed border-kq-navy/25 px-4 py-3 text-sm font-medium text-kq-ink/65">
        <ShieldCheck className="size-5 shrink-0" aria-hidden />
        TODO(setup): the spam check appears here once the Cloudflare Turnstile keys are added.
      </p>
    ) : null;
  }
  return <div ref={box} className="min-h-[65px]" />;
}
