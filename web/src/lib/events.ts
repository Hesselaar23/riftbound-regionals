import type { EventData, Deck } from "@/types";
import vegas from "@/data/vegas-rc.json";
import utrecht from "@/data/utrecht-rq.json";
import vancouver from "@/data/vancouver-rq.json";

// Order: live championship first, then RQs most recent first.
export const EVENTS: EventData[] = [
  vegas as EventData,
  vancouver as EventData,
  utrecht as EventData,
];

export const bySlug = (slug: string) =>
  EVENTS.find((e) => e.event.slug === slug) ?? EVENTS[0];

export const shortName = (name: string) =>
  name.replace("Regional Championship", "RC").replace("Regional Qualifier", "RQ");

export const baseLegend = (s: string) => s.split(",")[0].trim();

export const fmtDate = (s: string) => {
  try {
    return new Date(s).toLocaleDateString(undefined, {
      year: "numeric",
      month: "short",
      day: "numeric",
    });
  } catch {
    return s;
  }
};

export const TIER_LABEL: Record<Deck["tier"], string> = {
  t1: "Champion",
  t2: "Finalist",
  t4: "Top 4",
  t8: "Top 8",
  t16: "Top 16",
  bo: "Best of",
};
