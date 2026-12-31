import { DoorOpen, Users } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { ConnectionCard } from "@/components/system";
import { RoomsTable } from "@/components/rooms";
import { PlayersTable } from "@/components/players";
import { number } from "@/lib/format";
import type { ServerStatus } from "@/types";

export function Metrics({ data }: { data: ServerStatus }) {
  const metrics = [
    {
      title: "Người chơi trực tuyến",
      value: data.online,
      icon: Users,
      hint: `${data.players.filter((player) => !!player.roomId).length} người trong phòng`,
      accent: true,
    },
    {
      title: "Phòng đang mở",
      value: data.rooms.length,
      icon: DoorOpen,
      hint: `${data.rooms.filter((room) => room.phase === "fight").length} trận đang diễn ra`,
      accent: false,
    },
  ];
  return (
    <div className="grid grid-cols-2 gap-4">
      {metrics.map((metric) => (
        <Card key={metric.title} className="gap-0 py-0">
          <CardContent className="p-5">
            <div className="flex items-start justify-between gap-2">
              <p className="text-xs leading-5 text-muted-foreground">
                {metric.title}
              </p>
              <metric.icon
                className={
                  metric.accent
                    ? "mt-0.5 size-4 shrink-0 text-primary"
                    : "mt-0.5 size-4 shrink-0 text-muted-foreground"
                }
                strokeWidth={1.6}
              />
            </div>
            <p
              className={`metric-value mb-3 mt-3 text-3xl font-medium sm:text-4xl ${metric.accent ? "text-primary" : ""}`}
            >
              {number(metric.value)}
            </p>
            <p className="text-[11px] leading-4 text-muted-foreground">
              {metric.hint}
            </p>
          </CardContent>
        </Card>
      ))}
    </div>
  );
}

export function Overview({
  data,
  now,
  onRoom,
}: {
  data: ServerStatus;
  now: number;
  onRoom: (id: number) => void;
}) {
  return (
    <div className="space-y-5">
      <div className="grid items-stretch gap-5 xl:grid-cols-[minmax(0,1fr)_330px]">
        <Metrics data={data} />
        <ConnectionCard data={data} />
      </div>
      <div className="grid items-start gap-5 xl:grid-cols-2">
        <RoomsTable rooms={data.rooms} onSelect={onRoom} compact />
        <PlayersTable
          players={data.players}
          now={now}
          onRoom={onRoom}
          compact
        />
      </div>
    </div>
  );
}
