import { useMemo, useState } from "react";
import type { EventData } from "@/types";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Search } from "lucide-react";

export function Roster({ data }: { data: EventData }) {
  const [q, setQ] = useState("");
  const players = data.players ?? [];
  const filtered = useMemo(() => {
    const n = q.trim().toLowerCase();
    return players.filter((p) => !n || p.toLowerCase().includes(n));
  }, [players, q]);

  return (
    <section className="space-y-4">
      <Card className="border-[color-mix(in_oklab,var(--rb-gold)_30%,transparent)] bg-[color-mix(in_oklab,var(--rb-gold)_7%,transparent)]">
        <div className="p-5 text-sm leading-relaxed text-muted-foreground">
          <span className="rb-gold font-semibold">Decklists aren't public for this event.</span>{" "}
          Regional Championships keep submitted decks — and the legend each player brought — hidden for
          competitive integrity. The official platform only exposes the enrolled player list until Riot
          publishes a post-event "Top Decks" breakdown. All{" "}
          <span className="rb-gold font-semibold">{players.length}</span> qualified competitors are below;
          legends &amp; decklists will appear here once Riot releases them.
        </div>
      </Card>

      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="text-lg font-semibold">
          Enrolled players <span className="text-sm font-normal text-muted-foreground">({players.length})</span>
        </h2>
        <div className="relative w-full sm:w-72">
          <Search className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
          <Input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search players…" className="pl-9" />
        </div>
      </div>

      <div className="grid grid-cols-[repeat(auto-fill,minmax(160px,1fr))] gap-2">
        {filtered.map((p, i) => (
          <Card key={p} className="flex-row items-center gap-2 px-3 py-2.5 text-sm">
            <span className="min-w-6 text-[11px] tabular-nums text-muted-foreground">{i + 1}</span>
            <span className="truncate">{p}</span>
          </Card>
        ))}
      </div>
      {filtered.length === 0 && <p className="py-10 text-center text-muted-foreground">No players match.</p>}
    </section>
  );
}
