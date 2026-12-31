import type { ReactNode } from "react";
import { Inbox, type LucideIcon } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import { phaseLabels } from "@/lib/format";
import type { RoomPhase } from "@/types";

export function PhaseBadge({ phase }: { phase: RoomPhase }) {
  return (
    <Badge
      variant="outline"
      className={cn(
        "gap-1.5 whitespace-nowrap border-border bg-muted/40 font-normal text-muted-foreground",
        phase === "fight" &&
          "border-emerald-400/20 bg-emerald-400/10 text-emerald-300",
        phase === "load" &&
          "border-amber-400/20 bg-amber-400/10 text-amber-200",
        phase === "pick" && "border-sky-400/20 bg-sky-400/10 text-sky-300",
      )}
    >
      <span className="size-1.5 rounded-full bg-current" />
      {phaseLabels[phase] ?? phase}
    </Badge>
  );
}

export function EmptyState({
  title,
  description,
  icon: Icon = Inbox,
}: {
  title: string;
  description: string;
  icon?: LucideIcon;
}) {
  return (
    <div className="flex min-h-48 flex-col items-center justify-center px-6 py-9 text-center">
      <div className="mb-4 flex size-10 items-center justify-center rounded-xl border border-border bg-muted/50 text-muted-foreground">
        <Icon className="size-5" strokeWidth={1.5} />
      </div>
      <p className="text-sm font-medium">{title}</p>
      <p className="mt-1.5 max-w-sm text-xs leading-5 text-muted-foreground">
        {description}
      </p>
    </div>
  );
}

export function Detail({
  label,
  children,
  mono = false,
}: {
  label: string;
  children: ReactNode;
  mono?: boolean;
}) {
  return (
    <div className="min-w-0">
      <dt className="text-xs text-muted-foreground">{label}</dt>
      <dd
        className={cn(
          "mt-1.5 break-words text-sm font-medium tabular-nums",
          mono && "font-mono text-xs",
        )}
      >
        {children}
      </dd>
    </div>
  );
}
