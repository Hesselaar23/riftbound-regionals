import type { CardLine, Deck, EventSummary } from "@/types";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { ScrollArea } from "@/components/ui/scroll-area";
import { cn } from "@/lib/utils";
import { TierBadge } from "./TierBadge";
import { PlayerLink } from "./PlayerLink";
import { CardArt } from "./CardArt";
import { InferredMark, splitLegend } from "./LegendName";

const total = (cards: CardLine[]) => cards.reduce((a, c) => a + (c.n || 0), 0);

/** One deck section as a grid of card images. `min` is the smallest card width in px. */
function CardSection({ title, cards, min, width, className }: {
  title: string;
  cards: CardLine[];
  min: number;
  width: number;
  className?: string;
}) {
  if (!cards?.length) return null;
  return (
    <section className={className}>
      <h4 className="mb-2.5 flex items-baseline gap-2 text-[11px] font-semibold uppercase tracking-wider rb-gold">
        {title} <span className="text-muted-foreground">{total(cards)}</span>
      </h4>
      <div className="grid gap-2.5" style={{ gridTemplateColumns: `repeat(auto-fill, minmax(${min}px, 1fr))` }}>
        {cards.map((c, i) => (
          <CardArt key={`${c.name}-${i}`} name={c.name} img={c.img} land={c.land} n={c.n} width={width} />
        ))}
      </div>
    </section>
  );
}

export function DeckDialog({ deck, event, open, onOpenChange }: {
  deck: Deck | null;
  event: EventSummary;
  open: boolean;
  onOpenChange: (v: boolean) => void;
}) {
  if (!deck) return null;
  const { name: legendName, sub: legendSub } = splitLegend(deck.legend);
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[94dvh] gap-0 p-0 sm:max-w-[min(1240px,calc(100vw-2rem))]">
        <DialogHeader className="flex-row items-end gap-4 space-y-0 border-b p-4 sm:p-5">
          <div className="flex shrink-0 gap-2.5">
            {deck.legendImg && <CardArt name={deck.legend} img={deck.legendImg} width={120} className="w-20 sm:w-28" />}
            {deck.championImg && <CardArt name={deck.champion} img={deck.championImg} width={120} className="w-20 sm:w-28" />}
          </div>
          <div className="min-w-0 flex-1">
            <TierBadge tier={deck.tier} className="mb-2">{deck.placement}</TierBadge>
            <DialogTitle className="text-xl sm:text-2xl">
              {legendName || <span className="italic text-muted-foreground">Legend not listed</span>}
              {deck.legendInferred && <InferredMark />}
            </DialogTitle>
            <DialogDescription className="text-sm text-muted-foreground">
              {[legendSub, deck.champion && `Champion: ${deck.champion}`].filter(Boolean).join(" · ")}
            </DialogDescription>
            <div className="mt-2 flex flex-wrap items-baseline gap-x-3 text-sm">
              <span className="font-semibold rb-teal"><PlayerLink name={deck.player} slug={deck.playerSlug} /></span>
              {deck.overallRank && <span className="font-bold rb-gold">#{deck.overallRank} overall</span>}
              <span className="text-xs text-muted-foreground">{event.name}</span>
            </div>
          </div>
        </DialogHeader>
        <ScrollArea className="max-h-[calc(94dvh-10rem)]">
          <div className="space-y-6 p-4 sm:p-5">
            <CardSection title="Main deck" cards={deck.main} min={92} width={180} />
            <div className={cn("grid gap-6", deck.sideboard.length > 0 && "lg:grid-cols-[minmax(0,1.3fr)_minmax(0,1fr)]")}>
              <div className="space-y-6">
                <CardSection title="Battlefields" cards={deck.battlefields} min={150} width={240} />
                <CardSection title="Rune pool" cards={deck.runePool} min={72} width={120} />
              </div>
              <CardSection title="Sideboard" cards={deck.sideboard} min={84} width={150} />
            </div>
            {event.sourceUrl && (
              <p className="text-[11px] text-muted-foreground">
                Decklist from{" "}
                <a className="underline hover:text-foreground" href={event.sourceUrl} target="_blank" rel="noopener">
                  Riot's Top Decks article
                </a>
                ; card art from Riot's official card gallery.
              </p>
            )}
          </div>
        </ScrollArea>
      </DialogContent>
    </Dialog>
  );
}
