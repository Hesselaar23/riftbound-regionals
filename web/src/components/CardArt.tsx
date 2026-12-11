import { useState } from "react";
import { artSrc, needsRotation } from "@/lib/cards";
import { cn } from "@/lib/utils";

/**
 * One card: official art with a count badge; the name shows on hover/focus (tap on mobile).
 * Unknown cards, or art that fails to load, fall back to a tile with the card's name.
 */
export function CardArt({ name, img, land, n, width = 160, className }: {
  name: string;
  img?: string;
  land?: boolean;
  n?: number;
  width?: number;
  className?: string;
}) {
  const [broken, setBroken] = useState(false);
  const showArt = img && !broken;
  return (
    <figure
      tabIndex={0}
      title={name}
      className={cn(
        "group relative m-0 overflow-hidden rounded-[6%/4.5%] bg-muted/40 outline-none ring-ring/60 focus-visible:ring-2",
        land ? "aspect-[1039/744]" : "aspect-[744/1039]",
        className
      )}
    >
      {showArt ? (
        <img
          {...artSrc(img, width)}
          alt={name}
          loading="lazy"
          decoding="async"
          onError={() => setBroken(true)}
          className={
            needsRotation(img, land)
              ? // upright file in a landscape frame: pre-rotation box is (frame height × frame width)
                "absolute left-1/2 top-1/2 h-[139.65%] w-[71.6%] max-w-none -translate-x-1/2 -translate-y-1/2 rotate-90 object-cover"
              : "size-full object-cover transition-transform duration-200 group-hover:scale-[1.03]"
          }
        />
      ) : (
        <div className="flex size-full items-center justify-center border border-dashed border-border p-2 text-center text-xs font-semibold text-muted-foreground">
          {name}
        </div>
      )}
      {n != null && (
        <span className="absolute right-1.5 top-1.5 rounded-md bg-black/80 px-1.5 py-0.5 text-xs font-extrabold tabular-nums text-[var(--rb-gold2)] shadow">
          ×{n}
        </span>
      )}
      {showArt && (
        <figcaption className="pointer-events-none absolute inset-x-0 bottom-0 translate-y-full bg-black/80 px-2 py-1 text-[11px] font-semibold leading-tight text-white transition-transform group-hover:translate-y-0 group-focus-visible:translate-y-0">
          {name}
        </figcaption>
      )}
    </figure>
  );
}
