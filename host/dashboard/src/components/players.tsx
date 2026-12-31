import { useMemo, useState } from "react";
import { ArrowUpRight, Search, Users } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { EmptyState } from "@/components/common";
import { bytes, duration, number } from "@/lib/format";
import type { Player } from "@/types";

export function PlayersTable({
  players,
  now,
  onRoom,
  advanced = false,
  compact = false,
}: {
  players: Player[];
  now: number;
  onRoom: (id: number) => void;
  advanced?: boolean;
  compact?: boolean;
}) {
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState("all");
  const filtered = useMemo(
    () =>
      players.filter((player) => {
        const search = query.trim().toLocaleLowerCase("vi-VN");
        const matches = `${player.uid} ${player.name} ${player.address ?? ""}`
          .toLocaleLowerCase("vi-VN")
          .includes(search);
        return (
          matches &&
          (filter === "all" ||
            (filter === "room" && !!player.roomId) ||
            (filter === "queued" && player.queued))
        );
      }),
    [players, query, filter],
  );

  return (
    <Card className="gap-0 overflow-hidden py-0">
      <CardHeader className="gap-4 border-b px-5 py-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <Users className="size-4 text-muted-foreground" />
            <CardTitle className="text-sm font-medium">
              Người chơi trực tuyến
            </CardTitle>
            <Badge variant="secondary">{players.length}</Badge>
          </div>
          {!compact && (
            <div className="relative w-full sm:w-64">
              <Search className="pointer-events-none absolute left-2.5 top-2.5 size-3.5 text-muted-foreground" />
              <Input
                className="h-9 bg-background/40 pl-8 text-xs"
                placeholder={
                  advanced ? "Tìm tên, UID hoặc địa chỉ IP…" : "Tìm người chơi…"
                }
                aria-label="Tìm người chơi"
                value={query}
                onChange={(event) => setQuery(event.target.value)}
              />
            </div>
          )}
        </div>
        {!compact && (
          <Tabs value={filter} onValueChange={setFilter}>
            <TabsList className="h-8">
              <TabsTrigger value="all" className="px-3 text-xs">
                Tất cả
              </TabsTrigger>
              <TabsTrigger value="room" className="px-3 text-xs">
                Trong phòng
              </TabsTrigger>
              <TabsTrigger value="queued" className="px-3 text-xs">
                Đang ghép trận
              </TabsTrigger>
            </TabsList>
          </Tabs>
        )}
      </CardHeader>
      <CardContent className="p-0">
        {filtered.length === 0 ? (
          <EmptyState
            icon={query ? Search : Users}
            title={
              query || filter !== "all"
                ? "Không tìm thấy người chơi"
                : "Chưa có người chơi trực tuyến"
            }
            description={
              query || filter !== "all"
                ? "Thử thay đổi từ khóa hoặc bộ lọc để xem các người chơi khác."
                : "Người chơi đăng nhập thành công sẽ xuất hiện tại đây cùng trạng thái kết nối."
            }
          />
        ) : (
          <Table>
            <TableHeader>
              <TableRow className="bg-muted/20 hover:bg-muted/20">
                <TableHead className="pl-5">Người chơi</TableHead>
                <TableHead>Trạng thái</TableHead>
                {advanced && (
                  <>
                    <TableHead>Cấp / hạng / sao</TableHead>
                    <TableHead>Tướng / trang phục</TableHead>
                    <TableHead>Địa chỉ IP</TableHead>
                  </>
                )}
                <TableHead className="pr-5">Đã kết nối</TableHead>
                {advanced && (
                  <TableHead className="pr-5 text-right">Nhận / gửi</TableHead>
                )}
              </TableRow>
            </TableHeader>
            <TableBody>
              {(compact ? filtered.slice(0, 5) : filtered).map((player) => (
                <TableRow key={player.uid}>
                  <TableCell className="py-4 pl-5">
                    <div className="flex items-center gap-3">
                      <div className="flex size-9 shrink-0 items-center justify-center rounded-full border border-primary/10 bg-primary/10 text-xs font-semibold text-primary">
                        {(player.name || "?")
                          .slice(0, 2)
                          .toLocaleUpperCase("vi-VN")}
                      </div>
                      <div>
                        <p className="max-w-52 truncate font-medium">
                          {player.name || "Chưa đặt tên"}
                        </p>
                        {advanced && (
                          <p className="mt-1 font-mono text-[11px] text-muted-foreground">
                            UID {player.uid}
                          </p>
                        )}
                      </div>
                    </div>
                  </TableCell>
                  <TableCell>
                    {player.queued ? (
                      <Badge
                        variant="outline"
                        className="border-amber-300/20 bg-amber-300/5 font-normal text-amber-200"
                      >
                        Đang ghép trận
                      </Badge>
                    ) : player.roomId ? (
                      <Button
                        variant="ghost"
                        size="sm"
                        className="-ml-2 text-primary"
                        onClick={() => onRoom(player.roomId!)}
                      >
                        Phòng #{player.roomId}
                        <ArrowUpRight className="size-3" />
                      </Button>
                    ) : (
                      <Badge
                        variant="outline"
                        className="font-normal text-muted-foreground"
                      >
                        Ở sảnh
                      </Badge>
                    )}
                    <p className="mt-1.5 text-[11px] text-muted-foreground">
                      {player.camp != null
                        ? `Đội ${player.camp} · Vị trí ${player.pos ?? "—"}`
                        : "Đã đăng nhập"}
                      {player.ready ? " · Sẵn sàng" : ""}
                    </p>
                  </TableCell>
                  {advanced && (
                    <>
                      <TableCell className="tabular-nums text-muted-foreground">
                        {number(player.level)} / {number(player.rankGrade)} /{" "}
                        {number(player.rankStar)}
                      </TableCell>
                      <TableCell className="font-mono text-xs text-muted-foreground">
                        {number(player.heroId)} / {number(player.skinId)}
                      </TableCell>
                      <TableCell className="font-mono text-xs text-muted-foreground">
                        {player.address?.replace(/^::ffff:/, "") || "—"}
                      </TableCell>
                    </>
                  )}
                  <TableCell className="whitespace-nowrap pr-5 text-xs text-muted-foreground">
                    {player.connectedAt
                      ? duration((now - player.connectedAt) / 1000)
                      : "—"}
                  </TableCell>
                  {advanced && (
                    <TableCell className="whitespace-nowrap pr-5 text-right font-mono text-xs text-muted-foreground">
                      {bytes(player.bytesRead)} / {bytes(player.bytesWritten)}
                    </TableCell>
                  )}
                </TableRow>
              ))}
            </TableBody>
          </Table>
        )}
      </CardContent>
      {filtered.length > 0 && !compact && (
        <div className="border-t px-5 py-3 text-xs text-muted-foreground">
          {filtered.length} / {players.length} người chơi
          {advanced ? " · Hạng hiển thị theo mã máy chủ" : ""}
        </div>
      )}
    </Card>
  );
}
