import type { EventData } from "@/types";
import { Card, CardContent } from "@/components/ui/card";
import { cn } from "@/lib/utils";
import { baseLegend, fmtDate } from "@/lib/events";
import { Roster } from "./Roster";
import { LegendMeta } from "./LegendMeta";
import { DeckGrid } from "./DeckGrid";
import { CalendarDays, MapPin } from "lucide-react";

function Stat({ k, v, sub, highlight }: { k: string; v: React.ReactNode; sub?: string; highlight?: boolean }) {
  return (
    <Card className={cn("gap-0 p-4", highlight && "border-[color-mix(in_oklab,var(--rb-gold)_35%,transparent)] bg-[color-mix(in_oklab,var(--rb-gold)_8%,transparent)]")}>
      <div className="text-[11px] uppercase tracking-wide text-muted-foreground">{k}</div>
      <div className={cn("mt-1 text-2xl font-extrabold leading-tight", highlight && "rb-gold")}>
        {v}{sub && <span className="text-sm font-semibold text-muted-foreground"> {sub}</span>}
      </div>
    </Card>
  );
}

export function EventView({ data }: { data: EventData }) {
  const e = data.event;
  const isRoster = !!data.players;
  const champ = e.stats?.champion;

  return (
    <div className="space-y-8">
      <header>
        <div className="text-xs font-bold uppercase tracking-[0.2em] rb-gold">
          {e.kind === "championship" ? "Regional Championship" : "Regional Qualifier"}
        </div>
        <h1 className="mt-2 text-3xl sm:text-4xl font-extrabold leading-none rb-title">{e.name}</h1>
        {e.format && <p className="mt-2 text-sm text-muted-foreground">{e.format}</p>}

        <div className="mt-4 flex flex-wrap items-center gap-2">
          {e.live && (
            <span className="inline-flex items-center gap-2 rounded-full border border-[rgba(255,107,122,.4)] px-3 py-1 text-xs text-[#ff6b7a]">
              <span className="live-dot size-1.5 rounded-full bg-[#ff6b7a]" /> Live now
            </span>
          )}
          <Pill icon={<CalendarDays className="size-3.5" />}>{e.dateRange || fmtDate(e.date)}</Pill>
          <Pill icon={<MapPin className="size-3.5" />}>{e.location}</Pill>
        </div>

        <div className="mt-5 grid grid-cols-2 sm:grid-cols-4 gap-3">
          {isRoster ? (
            <>
              <Stat k="Enrolled players" v={e.registered ?? data.players!.length} sub={`/ ${e.capacity ?? ""}`} highlight />
              <Stat k="Status" v={e.live ? "In progress" : "Complete"} />
              <Stat k="Decklists" v="Hidden" />
              <Stat k="Format" v="Best of 3" />
            </>
          ) : (
            <>
              <Stat k="Champion" v={champ ? champ.player : "—"} highlight />
              <Stat k="Winning legend" v={champ ? baseLegend(champ.legend) : "—"} />
              <Stat k="Published decks" v={data.decks!.length} />
              <Stat k="Legends in field" v={`${e.stats?.uniqueLegends ?? 0}+`} />
            </>
          )}
        </div>
      </header>

      {isRoster ? (
        <Roster data={data} />
      ) : (
        <>
          {data.legendMeta && <LegendMeta legendMeta={data.legendMeta} />}
          {data.decks && <DeckGrid decks={data.decks} event={e} />}
        </>
      )}

      <CardContent className="px-0 text-xs text-muted-foreground">
        Source:{" "}
        <a className="underline hover:text-foreground" href={e.sourceUrl} target="_blank" rel="noopener">{e.source}</a>{" "}
        · captured {new Date(e.capturedAt).toLocaleString()}
      </CardContent>
    </div>
  );
}

function Pill({ icon, children }: { icon: React.ReactNode; children: React.ReactNode }) {
  return (
    <span className="inline-flex items-center gap-1.5 rounded-full border bg-card px-3 py-1 text-xs text-muted-foreground">
      {icon}{children}
    </span>
  );
}
