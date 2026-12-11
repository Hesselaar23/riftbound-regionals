export type CardLine = { n: number; name: string };

export type Deck = {
  id: string;
  player: string;
  legend: string;
  champion: string;
  overallRank: number | null;
  placement: string;
  tier: "t1" | "t2" | "t4" | "t8" | "t16" | "bo";
  counts: { main: number; battlefields: number; sideboard: number };
  main: CardLine[];
  battlefields: CardLine[];
  runePool: CardLine[];
  sideboard: CardLine[];
};

export type LegendMeta = {
  legend: string;
  day1: number;
  day2: number;
  pctDay1: string;
  pctDay2: string;
};

export type EventMeta = {
  name: string;
  slug: string;
  kind: "championship" | "rq";
  date: string;
  dateRange?: string;
  dateNote?: string;
  location: string;
  format?: string;
  source: string;
  sourceUrl: string;
  capturedAt: string;
  live?: boolean;
  decksHidden?: boolean;
  registered?: number;
  capacity?: number;
  stats?: {
    publishedDecks?: number;
    uniqueLegends?: number;
    champion?: { player: string; legend: string } | null;
  };
};

export type EventData = {
  event: EventMeta;
  players?: string[];
  legendMeta?: LegendMeta[];
  legendSpotlight?: { legend: string; decks: number; best: number }[];
  decks?: Deck[];
};
