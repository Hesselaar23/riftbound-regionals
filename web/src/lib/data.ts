import type { EventDetail, SiteData } from "@/types";
import site from "@/data/site.json";

export const SITE = site as SiteData;

export const eventBySlug = (slug: string) => SITE.events.find((e) => e.slug === slug);
export const playerBySlug = (slug: string) => SITE.players.find((p) => p.slug === slug);

const cache = new Map<string, Promise<EventDetail>>();
/** Per-event detail (decks, legend table, roster) lives in public/data/events/<slug>.json. */
export function loadEvent(slug: string): Promise<EventDetail> {
  let p = cache.get(slug);
  if (!p) {
    p = fetch(`./data/events/${slug}.json`).then((r) => {
      if (!r.ok) throw new Error(`Could not load ${slug} (HTTP ${r.status})`);
      return r.json() as Promise<EventDetail>;
    });
    p.catch(() => cache.delete(slug));
    cache.set(slug, p);
  }
  return p;
}
