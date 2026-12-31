import { useState } from "react";
import {
  ArrowUpRight,
  Bot,
  ChevronDown,
  Crown,
  DoorOpen,
  Users,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Progress } from "@/components/ui/progress";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Detail, EmptyState, PhaseBadge } from "@/components/common";
import { kindLabels, number } from "@/lib/format";
import type { Room } from "@/types";

export function RoomsTable({
  rooms,
  onSelect,
  compact = false,
  advanced = false,
}: {
  rooms: Room[];
  onSelect: (id: number) => void;
  compact?: boolean;
  advanced?: boolean;
}) {
  return (
    <Card className="gap-0 overflow-hidden py-0">
      <CardHeader className="flex flex-row items-center justify-between border-b px-5 py-4">
        <div className="flex items-center gap-2.5">
          <DoorOpen className="size-4 text-muted-foreground" />
          <CardTitle className="text-sm font-medium">Phòng đấu</CardTitle>
          <Badge variant="secondary" className="tabular-nums">
            {rooms.length}
          </Badge>
        </div>
        {compact && (
          <span className="text-xs text-muted-foreground">
            {rooms.filter((room) => room.phase === "fight").length} trong trận
          </span>
        )}
      </CardHeader>
      <CardContent className="p-0">
        {rooms.length === 0 ? (
          <EmptyState
            icon={DoorOpen}
            title="Chưa có phòng đấu"
            description="Phòng sẽ xuất hiện khi người chơi tạo tổ đội, phòng tùy chọn hoặc bắt đầu ghép trận."
          />
        ) : (
          <Table>
            <TableHeader>
              <TableRow className="bg-muted/20 hover:bg-muted/20">
                <TableHead className="pl-5">Phòng</TableHead>
                <TableHead>Trạng thái</TableHead>
                <TableHead>Thành viên</TableHead>
                {advanced && (
                  <>
                    <TableHead>Bản đồ</TableHead>
                    <TableHead className="text-right">Khung hình</TableHead>
                  </>
                )}
                <TableHead className="w-12">
                  <span className="sr-only">Chi tiết</span>
                </TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {(compact ? rooms.slice(0, 5) : rooms).map((room) => (
                <TableRow key={room.id}>
                  <TableCell className="py-4 pl-5">
                    <button
                      className="text-left hover:text-primary focus-visible:rounded focus-visible:outline-2 focus-visible:outline-ring"
                      onClick={() => onSelect(room.id)}
                    >
                      <span className="block font-medium">#{room.id}</span>
                      <span className="mt-1 block text-xs text-muted-foreground">
                        {kindLabels[room.kind] ?? room.kind}
                      </span>
                    </button>
                  </TableCell>
                  <TableCell>
                    <PhaseBadge phase={room.phase} />
                  </TableCell>
                  <TableCell>
                    <div className="flex items-center gap-1.5 tabular-nums">
                      <Users className="size-3.5 text-muted-foreground" />
                      {room.players}
                      <span className="text-muted-foreground">
                        /{" "}
                        {room.capacity ??
                          room.maxPerCamp * (room.kind === "party" ? 1 : 2)}
                      </span>
                      {room.bots > 0 && (
                        <span className="ml-1 text-xs text-muted-foreground">
                          +{room.bots} bot
                        </span>
                      )}
                    </div>
                  </TableCell>
                  {advanced && (
                    <>
                      <TableCell className="text-muted-foreground">
                        ID {room.mapId}
                      </TableCell>
                      <TableCell className="text-right font-mono text-xs tabular-nums text-muted-foreground">
                        {number(room.frame)}
                      </TableCell>
                    </>
                  )}
                  <TableCell className="pr-4">
                    <Button
                      variant="ghost"
                      size="icon-sm"
                      aria-label={`Xem phòng ${room.id}`}
                      onClick={() => onSelect(room.id)}
                    >
                      <ArrowUpRight className="size-4" />
                    </Button>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        )}
        {compact && rooms.length > 5 && (
          <p className="border-t px-5 py-3 text-xs text-muted-foreground">
            Đang hiển thị 5 / {rooms.length} phòng. Mở mục Phòng đấu để xem đầy
            đủ.
          </p>
        )}
      </CardContent>
    </Card>
  );
}

export function RoomDialog({
  room,
  selectedId,
  onClose,
}: {
  room: Room | undefined;
  selectedId: number | null;
  onClose: () => void;
}) {
  const [advanced, setAdvanced] = useState(false);
  const loaded = room?.loaded;
  const percentage =
    room && loaded != null && room.players > 0
      ? Math.min(100, (loaded / room.players) * 100)
      : 0;
  return (
    <Dialog
      open={selectedId !== null}
      onOpenChange={(open) => {
        if (!open) onClose();
      }}
    >
      <DialogContent className="thin-scrollbar max-h-[88svh] overflow-y-auto border border-border p-6 sm:max-w-4xl">
        <DialogHeader>
          <DialogTitle className="flex flex-wrap items-center gap-3 pr-5 text-xl">
            Phòng #{selectedId}
            {room && <PhaseBadge phase={room.phase} />}
          </DialogTitle>
          <DialogDescription>
            {room
              ? `${kindLabels[room.kind]} · Thông tin cập nhật cùng máy chủ`
              : "Phòng này đã đóng hoặc không còn trong trạng thái hiện tại."}
          </DialogDescription>
        </DialogHeader>
        {room && (
          <>
            <dl className="grid grid-cols-2 gap-x-5 gap-y-6 rounded-lg border bg-background/40 p-4 sm:grid-cols-4">
              <Detail label="Người chơi / sức chứa">
                {room.players} /{" "}
                {room.capacity ??
                  room.maxPerCamp * (room.kind === "party" ? 1 : 2)}
              </Detail>
              <Detail label="Bot">{room.bots}</Detail>
              <Detail label="Số người mỗi đội">{room.maxPerCamp}</Detail>
              <Detail label="Đã sẵn sàng">
                {room.members
                  ? `${room.members.filter((member) => !member.isBot && member.ready).length} / ${room.players}`
                  : "—"}
              </Detail>
            </dl>
            {loaded != null && (
              <div className="space-y-2">
                <div className="flex justify-between text-xs">
                  <span className="text-muted-foreground">
                    Người chơi đã tải trận
                  </span>
                  <span className="tabular-nums">
                    {loaded} / {room.players}
                  </span>
                </div>
                <Progress
                  value={percentage}
                  className="h-1.5"
                  aria-label="Tiến độ tải trận"
                />
              </div>
            )}
            <div className="overflow-hidden rounded-lg border">
              <Table>
                <TableHeader>
                  <TableRow className="bg-muted/30">
                    <TableHead className="pl-4">Thành viên</TableHead>
                    <TableHead>Đội</TableHead>
                    {advanced && <TableHead>Tướng / trang phục</TableHead>}
                    <TableHead>Sẵn sàng</TableHead>
                    <TableHead className="pr-4">Tải trận</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {room.members?.map((member) => (
                    <TableRow
                      key={`${member.isBot ? "bot" : "player"}-${member.uid}`}
                    >
                      <TableCell className="py-3 pl-4">
                        <div className="flex items-center gap-2">
                          {member.isBot ? (
                            <Bot className="size-4 text-muted-foreground" />
                          ) : (
                            <span
                              className={`size-1.5 rounded-full ${member.online ? "bg-primary" : "bg-muted-foreground"}`}
                            />
                          )}
                          <span className="font-medium">
                            {member.name || "Chưa đặt tên"}
                          </span>
                          {member.uid === room.hostUid && (
                            <Crown
                              aria-label="Chủ phòng"
                              className="size-3.5 text-amber-300"
                            />
                          )}
                        </div>
                        {(advanced || member.isBot || !member.online) && (
                          <p className="mt-1 pl-3.5 text-xs text-muted-foreground">
                            {member.isBot
                              ? "Bot"
                              : advanced
                                ? `UID ${member.uid}${member.online ? "" : " · Ngoại tuyến"}`
                                : "Ngoại tuyến"}
                          </p>
                        )}
                      </TableCell>
                      <TableCell className="tabular-nums">
                        {member.camp}
                        {advanced ? ` / ${member.pos}` : ""}
                      </TableCell>
                      {advanced && (
                        <TableCell className="font-mono text-xs text-muted-foreground">
                          {member.heroId} / {member.skinId}
                        </TableCell>
                      )}
                      <TableCell>
                        <span
                          className={
                            member.ready
                              ? "text-primary"
                              : "text-muted-foreground"
                          }
                        >
                          {member.ready ? "Sẵn sàng" : "Đang chờ"}
                        </span>
                      </TableCell>
                      <TableCell className="pr-4 text-muted-foreground">
                        {member.isBot
                          ? "—"
                          : member.loaded
                            ? "Đã tải"
                            : "Chưa tải"}
                      </TableCell>
                    </TableRow>
                  ))}
                  {!room.members && (
                    <TableRow>
                      <TableCell
                        colSpan={5}
                        className="py-8 text-center text-muted-foreground"
                      >
                        Máy chủ chưa cung cấp danh sách thành viên.
                      </TableCell>
                    </TableRow>
                  )}
                </TableBody>
              </Table>
            </div>
            <Button
              variant="ghost"
              size="sm"
              className="w-fit text-xs text-muted-foreground"
              aria-expanded={advanced}
              onClick={() => setAdvanced((value) => !value)}
            >
              Thông tin nâng cao
              <ChevronDown
                className={advanced ? "size-3 rotate-180" : "size-3"}
              />
            </Button>
            {advanced && (
              <dl className="grid grid-cols-2 gap-5 rounded-lg border bg-background/40 p-4 sm:grid-cols-3">
                <Detail label="UID chủ phòng">{room.hostUid}</Detail>
                <Detail label="Bản đồ / loại">
                  {room.mapId} / {number(room.mapType)}
                </Detail>
                <Detail label="Cấp AI">{number(room.aiLevel)}</Detail>
                <Detail label="Khung hình hiện tại">
                  {number(room.frame)}
                </Detail>
                <Detail label="Lệnh đang chờ">
                  {number(room.pendingCommands)}
                </Detail>
              </dl>
            )}
          </>
        )}
      </DialogContent>
    </Dialog>
  );
}
