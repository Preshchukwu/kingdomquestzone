import { clsx, type ClassValue } from "clsx";
import { extendTailwindMerge } from "tailwind-merge";

/**
 * tailwind-merge must know our custom type scale (globals.css @theme --text-*), otherwise it
 * treats `text-h2` as a colour and drops it when a `text-kq-*` colour is also present.
 */
const twMerge = extendTailwindMerge({
  extend: {
    theme: {
      text: ["mega", "display", "h1", "h2", "h3", "lead", "body", "small", "eyebrow", "card"],
    },
  },
});

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}
