import { useState } from "react";
import { EVENTS, shortName } from "@/lib/events";
import { EventView } from "@/components/EventView";
import { cn } from "@/lib/utils";

export default function App() {
  const [slug, setSlug] = useState(EVENTS[0].event.slug);
  const data = EVENTS.find((e) => e.event.slug === slug) ?? EVENTS[0];

  return (
    <div className="min-h-dvh rb-app-bg">
      <header className="sticky top-0 z-30 border-b bg-background/80 backdrop-blur">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center gap-4 px-5 py-3">
          <div className="flex items-baseline gap-2.5 font-extrabold tracking-tight">
            <span className="rb-gold">◆</span> Riftbound Regionals
            <span className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
              deck &amp; meta explorer
            </span>
          </div>
          <nav className="ml-auto flex flex-wrap gap-1.5">
            {EVENTS.map((e) => {
              const active = e.event.slug === slug;
              return (
                <button
                  key={e.event.slug}
                  onClick={() => setSlug(e.event.slug)}
                  className={cn(
                    "rounded-full border px-3.5 py-1.5 text-[13px] font-semibold transition-colors whitespace-nowrap",
                    active
                      ? "border-transparent bg-gradient-to-b from-[var(--rb-gold2)] to-[var(--rb-gold)] text-[#241a06]"
                      : "bg-card text-muted-foreground hover:text-foreground"
                  )}
                >
                  {e.event.live && <span className="mr-1.5 text-[#ff6b7a]">●</span>}
                  {shortName(e.event.name)}
                </button>
              );
            })}
          </nav>
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-5 py-8">
        <EventView key={slug} data={data} />
      </main>

      <footer className="mt-10 border-t">
        <div className="mx-auto max-w-6xl px-5 py-6 text-xs leading-relaxed text-muted-foreground">
          Fan-made viewer over <b className="text-foreground/80">official Riot Organized Play</b> data (playriftbound.com).
          Not affiliated with or endorsed by Riot Games. Riftbound and League of Legends are trademarks of Riot Games, Inc.
          Data is a point-in-time snapshot — see each event's source link.
        </div>
      </footer>
    </div>
  );
}
