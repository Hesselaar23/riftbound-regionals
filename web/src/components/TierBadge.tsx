import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import type { Deck } from "@/types";

export function TierBadge({ tier, children, className }: { tier: Deck["tier"]; children: React.ReactNode; className?: string }) {
  return (
    <Badge className={cn(`tier-${tier}`, "rounded-md font-bold tracking-wide uppercase text-[10px]", className)}>
      {children}
    </Badge>
  );
}
