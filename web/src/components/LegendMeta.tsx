import { useMemo, useState } from "react";
import type { LegendMeta as LM } from "@/types";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { cn } from "@/lib/utils";

type Mode = "day1" | "day2";

export function LegendMeta({ legendMeta }: { legendMeta: LM[] }) {
  const [mode, setMode] = useState<Mode>("day1");

  const rows = useMemo(() => {
    const sorted = [...legendMeta].sort((a, b) => (b[mode] || 0) - (a[mode] || 0)).filter((r) => r[mode] > 0);
    const max = Math.max(1, ...sorted.map((r) => r[mode] || 0));
    return { sorted, max };
  }, [legendMeta, mode]);

  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between gap-4 space-y-0">
        <div>
          <CardTitle>Legend meta breakdown</CardTitle>
          <p className="text-sm text-muted-foreground mt-1">
            Players on each legend — Day 1 field vs Day 2 (those who made the cut).
          </p>
        </div>
        <div className="inline-flex rounded-lg border p-0.5 text-xs shrink-0">
          {(["day1", "day2"] as Mode[]).map((m) => (
            <button
              key={m}
              onClick={() => setMode(m)}
              className={cn(
                "px-3 py-1.5 rounded-md transition-colors",
                mode === m ? "bg-muted font-semibold text-foreground" : "text-muted-foreground hover:text-foreground"
              )}
            >
              {m === "day1" ? "Day 1 field" : "Day 2 (made cut)"}
            </button>
          ))}
        </div>
      </CardHeader>
      <CardContent className="space-y-1.5">
        {rows.sorted.map((r) => {
          const pct = mode === "day1" ? r.pctDay1 : r.pctDay2;
          return (
            <div key={r.legend} className="grid grid-cols-[130px_1fr_auto] sm:grid-cols-[160px_1fr_auto] items-center gap-3">
              <div className="text-sm font-medium truncate" title={r.legend}>{r.legend}</div>
              <div className="relative h-5 rounded-md border bg-muted/40 overflow-hidden">
                <div
                  className={cn("absolute inset-y-0 left-0 rounded-md", mode === "day2" ? "bar-d2" : "bar-d1")}
                  style={{ width: `${((r[mode] / rows.max) * 100).toFixed(1)}%` }}
                />
              </div>
              <div className="text-xs tabular-nums text-muted-foreground min-w-[84px] text-right">
                <span className="text-foreground font-semibold">{r[mode]}</span>
                {pct ? ` · ${pct}` : ""}
              </div>
            </div>
          );
        })}
      </CardContent>
    </Card>
  );
}
