import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import { cn } from "@/lib/utils";

/** "Legend, Title" split into name + subtitle, with the "from champion" / "not listed" states. */
export function splitLegend(legend: string) {
  const [name, ...rest] = legend.split(",");
  return { name: name.trim(), sub: rest.join(",").trim() };
}

export function InferredMark({ className }: { className?: string }) {
  return (
    <Tooltip>
      <TooltipTrigger asChild>
        <span
          tabIndex={0}
          className={cn("ml-1.5 cursor-help rounded border border-dashed px-1 py-px align-middle text-[10px] font-medium text-muted-foreground", className)}
        >
          from champion
        </span>
      </TooltipTrigger>
      <TooltipContent>Riot's article doesn't name the legend; worked out from the chosen champion.</TooltipContent>
    </Tooltip>
  );
}

/** Inline legend label for tables and lists. */
export function LegendName({ legend, inferred, short }: { legend: string; inferred?: boolean; short?: boolean }) {
  if (!legend) return <span className="italic text-muted-foreground">Legend not listed</span>;
  const { name } = splitLegend(legend);
  return (
    <span>
      {short ? name : legend}
      {inferred && <InferredMark />}
    </span>
  );
}
