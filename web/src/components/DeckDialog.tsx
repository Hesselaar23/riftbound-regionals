import type { CardLine, Deck, EventSummary } from "@/types";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { ScrollArea } from "@/components/ui/scroll-area";
import { TierBadge } from "./TierBadge";
import { PlayerLink } from "./PlayerLink";
import { InferredMark, splitLegend } from "./LegendName";

function CardColumn({ title, cards }: { title: string; cards: CardLine[] }) {
  if (!cards?.length) return null;
  const total = cards.reduce((a, c) => a + (c.n || 0), 0);
  return (
    <div>
      <h4 className="flex justify-between text-[11px] font-semibold uppercase tracking-wider rb-gold mb-2">
        <span>{title}</span>
        <span className="text-muted-foreground">{total}</span>
      </h4>
      <ul className="text-sm">
        {cards.map((c, i) => (
          <li key={i} className="flex gap-2.5 py-1 border-b border-dashed border-border/60 last:border-0">
            <span className="tabular-nums font-semibold rb-gold min-w-[20px]">{c.n}</span>
            <span>{c.name}</span>
          </li>
        ))}
      </ul>
    </div>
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
      <DialogContent className="max-w-[720px] p-0 gap-0">
        <DialogHeader className="p-5 border-b space-y-0 flex-row items-start gap-4">
          <div className="flex-1">
            <TierBadge tier={deck.tier} className="mb-2">{deck.placement}</TierBadge>
            <DialogTitle className="text-xl">
              {legendName || <span className="italic text-muted-foreground">Legend not listed</span>}
              {deck.legendInferred && <InferredMark />}
            </DialogTitle>
            <p className="text-sm text-muted-foreground">
              {[legendSub, deck.champion && `Champion: ${deck.champion}`].filter(Boolean).join(" · ")}
            </p>
          </div>
          <div className="text-right pr-6">
            <div className="font-bold rb-gold">{deck.overallRank ? `#${deck.overallRank}` : deck.placement}</div>
            <div className="text-sm font-semibold rb-teal">
              <PlayerLink name={deck.player} slug={deck.playerSlug} />
            </div>
          </div>
        </DialogHeader>
        <ScrollArea className="max-h-[70vh]">
          <div className="p-5">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-7 gap-y-5">
              <CardColumn title="Main deck" cards={deck.main} />
              <div className="space-y-5">
                <CardColumn title="Battlefields" cards={deck.battlefields} />
                <CardColumn title="Rune pool" cards={deck.runePool} />
                <CardColumn title="Sideboard" cards={deck.sideboard} />
              </div>
            </div>
            <p className="mt-5 text-[11px] text-muted-foreground">
              {event.name}
              {event.sourceUrl && (
                <>
                  {" "}· from{" "}
                  <a className="underline hover:text-foreground" href={event.sourceUrl} target="_blank" rel="noopener">
                    Riot's Top Decks article
                  </a>
                </>
              )}
            </p>
          </div>
        </ScrollArea>
      </DialogContent>
    </Dialog>
  );
}
