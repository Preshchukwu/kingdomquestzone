import type { StaticImageData } from "next/image";

export type EventPhoto = {
  src: StaticImageData | string;
  /** Describe the moment, not "photo of…". */
  alt: string;
  /** Short handwritten-style caption, e.g. "Youth night, Ikeja". */
  caption: string;
};

/**
 * Real photos from past Kingdom Quest events, used by the Merry Heart polaroid stack.
 * TODO(content): add 3+ real photos (with permission from the people pictured). Never stock or AI images.
 * Import them statically from src/content/photos/ so next/image can size and blur them.
 */
export const EVENT_PHOTOS: readonly EventPhoto[] = [];
