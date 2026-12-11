// Shapes of the generated data (pipeline/lib/site.mjs writes them).
/** img: file name on Riot's CDN (see lib/cards.ts); land: landscape card (battlefields). */
export type CardLine = { n: number; name: string; img?: string; land?: true };
export type Tier = "t1" | "t2" | "t4" | "t8" | "t16" | "bo";
export type Kind = "RC" | "RQ";

export type LegendMeta = { legend: string; day1: number; day2: number; pctDay1: string; pctDay2: string };

export type EventSummary = {
  slug: string;
  name: string;
  kind: Kind;
  date: string | null;
  location: string;
  deckCount: number;
  rosterCount: number | null;
  hasDecks: boolean;
  champion: { player: string; playerSlug: string; legend: string } | null;
  sourceUrl: string | null;
};

export type PlayerResult = {
  eventSlug: string;
  eventName: string;
  date: string | null;
  kind: Kind;
  deckId: string;
  placement: string;
  tier: Tier;
  overallRank: number | null;
  legend: string;
  champion: string;
  legendInferred?: true;
};

export type PlayerSummary = { slug: string; name: string; handles: string[]; results: PlayerResult[] };
export type SiteData = { events: EventSummary[]; players: PlayerSummary[]; legendArt: Record<string, string> };

export type Deck = {
  id: string;
  player: string;
  playerSlug: string;
  legend: string;
  legendInferred?: true;
  legendImg?: string;
  champion: string;
  championImg?: string;
  overallRank: number | null;
  placement: string;
  tier: Tier;
  counts: { main: number; battlefields: number; sideboard: number };
  main: CardLine[];
  battlefields: CardLine[];
  runePool: CardLine[];
  sideboard: CardLine[];
};

export type EventDetail = {
  event: EventSummary;
  legendMeta: LegendMeta[];
  legendSpotlight: { legend: string; decks: number; best: number }[];
  decks: Deck[];
  roster: { name: string; playerSlug: string | null }[] | null;
};
