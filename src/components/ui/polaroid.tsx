import { Camera } from "lucide-react";
import Image, { type StaticImageData } from "next/image";

import { cn } from "@/lib/cn";

type Props = {
  caption: string;
  className?: string;
} & (
  | { src: StaticImageData | string; alt: string; placeholder?: false; sizes?: string }
  | { placeholder: true; src?: never; alt?: never; sizes?: never }
);

/**
 * Photo in a white instant-film frame with a handwritten-style caption (design-system §5, Groovory
 * about-page reference). `placeholder` renders a clearly marked TODO(content) slot instead of a photo.
 * Tilt is applied by the parent so it can be animated.
 */
export function Polaroid(props: Props) {
  const { caption, className } = props;
  return (
    <figure
      className={cn(
        "rounded-[6px] bg-kq-white p-[5%] pb-[4%] shadow-float ring-1 ring-kq-navy/5",
        "transition-transform duration-300 ease-[var(--ease-pop)] hover:-translate-y-2 hover:scale-[1.02]",
        className,
      )}
    >
      <div className="relative aspect-[4/5] overflow-hidden rounded-[3px] bg-kq-blue-100">
        {props.placeholder ? (
          <div
            data-placeholder="event-photo"
            className="absolute inset-0 grid place-items-center bg-[repeating-linear-gradient(135deg,var(--color-kq-blue-100)_0_14px,var(--color-kq-cream)_14px_28px)] p-4 text-center"
          >
            <div className="flex flex-col items-center gap-2 rounded-xl border-2 border-dashed border-kq-navy/40 bg-kq-white/80 px-3 py-4 font-brand text-xs font-semibold text-kq-navy uppercase">
              <Camera className="size-6" aria-hidden />
              <span className="normal-case">TODO(content)</span>
              <span className="font-sans text-[0.7rem] font-semibold tracking-normal normal-case">
                Real event photo
              </span>
            </div>
          </div>
        ) : (
          <Image
            src={props.src}
            alt={props.alt}
            fill
            sizes={props.sizes ?? "(min-width: 1024px) 18rem, 60vw"}
            className="object-cover"
            placeholder={typeof props.src === "string" ? "empty" : "blur"}
          />
        )}
      </div>
      <figcaption className="mt-[5%] text-center font-brand text-[clamp(0.95rem,1.4vw,1.15rem)] font-medium text-kq-navy -rotate-1">
        {caption}
      </figcaption>
    </figure>
  );
}
