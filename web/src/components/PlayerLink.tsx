import { href } from "@/lib/route";
import { cn } from "@/lib/utils";

/** A player's name linked to their page; plain text when they have no page. stopPropagation so a
 *  click inside a clickable deck tile goes to the player instead of opening the deck. */
export function PlayerLink({ name, slug, className }: { name: string; slug: string | null | undefined; className?: string }) {
  if (!slug) return <span className={className}>{name}</span>;
  return (
    <a
      href={href({ name: "player", slug })}
      onClick={(e) => e.stopPropagation()}
      className={cn("underline-offset-2 hover:underline", className)}
    >
      {name}
    </a>
  );
}
