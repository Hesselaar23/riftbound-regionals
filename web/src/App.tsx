import { SITE, eventBySlug, playerBySlug } from "@/lib/data";
import { shortName } from "@/lib/format";
import { href } from "@/lib/route";
import { useRoute } from "@/lib/useRoute";
import { EventView } from "@/components/EventView";
import { NotFound } from "@/components/NotFound";
import { PlayersIndex } from "@/components/PlayersIndex";
import { PlayerPage } from "@/components/PlayerPage";
import { TooltipProvider } from "@/components/ui/tooltip";
import { cn } from "@/lib/utils";

const pill = (active: boolean) =>
  cn(
    "shrink-0 rounded-full border px-3.5 py-1.5 text-[13px] font-semibold transition-colors whitespace-nowrap",
    active
      ? "border-transparent bg-gradient-to-b from-[var(--rb-gold2)] to-[var(--rb-gold)] text-[#241a06]"
      : "bg-card text-muted-foreground hover:text-foreground"
  );

export default function App() {
  const route = useRoute();
  const currentEvent = route.name === "home" ? SITE.events[0]?.slug : route.name === "event" ? route.slug : null;

  let page: React.ReactNode;
  if (route.name === "home") page = SITE.events[0] ? <EventView summary={SITE.events[0]} /> : <NotFound what="event" />;
  else if (route.name === "event") {
    const e = eventBySlug(route.slug);
    page = e ? <EventView key={e.slug} summary={e} /> : <NotFound what="event" />;
  } else if (route.name === "players") page = <PlayersIndex />;
  else if (route.name === "player") {
    const p = playerBySlug(route.slug);
    page = p ? <PlayerPage key={p.slug} player={p} /> : <NotFound what="player" />;
  }
  else page = <NotFound />;

  return (
    <TooltipProvider delayDuration={150}>
      <div className="min-h-dvh rb-app-bg">
        <header className="sticky top-0 z-30 border-b bg-background/80 backdrop-blur">
          <div className="mx-auto flex max-w-6xl items-center gap-4 px-5 py-3">
            <a href={href({ name: "home" })} className="flex shrink-0 items-baseline gap-2.5 font-extrabold tracking-tight">
              <span className="rb-gold">◆</span> Riftbound Regionals
            </a>
            <nav className="-mx-1 flex min-w-0 flex-1 gap-1.5 overflow-x-auto px-1 py-1 [scrollbar-width:thin]">
              {SITE.events.map((e) => (
                <a key={e.slug} href={href({ name: "event", slug: e.slug })} className={pill(e.slug === currentEvent)}>
                  {shortName(e.name)}
                </a>
              ))}
            </nav>
            <a href={href({ name: "players" })} className={pill(route.name === "players" || route.name === "player")}>
              Players
            </a>
          </div>
        </header>

        <main className="mx-auto max-w-6xl px-5 py-8">{page}</main>

        <footer className="mt-10 border-t">
          <div className="mx-auto max-w-6xl px-5 py-6 text-xs leading-relaxed text-muted-foreground">
            Fan-made viewer over <b className="text-foreground/80">official Riot Organized Play</b> data (playriftbound.com),
            refreshed daily. Not affiliated with or endorsed by Riot Games. Riftbound and League of Legends are
            trademarks of Riot Games, Inc.
          </div>
        </footer>
      </div>
    </TooltipProvider>
  );
}
