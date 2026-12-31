import { useState } from "react";
import {
  ArrowDownLeft,
  ArrowUpRight,
  Check,
  CheckCheck,
  Copy,
  Cpu,
  HardDrive,
  Layers3,
  Network,
  Server,
  Wifi,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Separator } from "@/components/ui/separator";
import { Detail, EmptyState } from "@/components/common";
import { bytes, clock, duration, number, preferredAddress } from "@/lib/format";
import type { ServerStatus } from "@/types";

export function ConnectionCard({
  data,
  expanded = false,
}: {
  data: ServerStatus;
  expanded?: boolean;
}) {
  const [copied, setCopied] = useState(false);
  const [copyError, setCopyError] = useState(false);
  const address = preferredAddress(data.addresses);
  const endpoint = address ? [address, data.tcpPort].join(":") : null;
  async function copy() {
    if (!address) return;
    try {
      await navigator.clipboard.writeText(endpoint!);
      setCopied(true);
      setCopyError(false);
      window.setTimeout(() => setCopied(false), 2200);
    } catch {
      setCopyError(true);
    }
  }
  return (
    <Card className="gap-4 py-5">
      <CardHeader className="flex flex-row items-center gap-2.5 px-5">
        <Wifi className="size-4 text-primary" />
        <CardTitle className="text-sm font-medium">Kết nối máy chủ</CardTitle>
      </CardHeader>
      <CardContent className="space-y-4 px-5">
        {expanded && (
          <p className="text-xs leading-5 text-muted-foreground">
            Dùng địa chỉ LAN trên thiết bị cùng mạng với máy chủ PC.
          </p>
        )}
        <div className="flex items-center justify-between gap-2 rounded-lg border bg-background/60 p-3">
          <div>
            <p className="mb-1 text-[11px] text-muted-foreground">
              Địa chỉ máy chủ
            </p>
            <p className="font-mono text-lg font-medium tracking-tight">
              {endpoint ?? "Chưa có địa chỉ"}
            </p>
          </div>
          <Button
            variant="ghost"
            size="icon"
            onClick={() => void copy()}
            disabled={!address}
            aria-label={copied ? "Đã sao chép địa chỉ" : "Sao chép địa chỉ máy chủ"}
            className={copied ? "text-primary" : "text-muted-foreground"}
          >
            {copied ? (
              <Check className="size-4" />
            ) : (
              <Copy className="size-4" />
            )}
          </Button>
        </div>
        {expanded && (
          <div className="flex items-center justify-between text-xs">
            <span className="text-muted-foreground">Cổng trò chơi</span>
            <Badge variant="outline" className="gap-1.5 font-mono font-normal">
              <span className="size-1.5 rounded-full bg-primary" />
              TCP {data.tcpPort}
            </Badge>
          </div>
        )}
        <p
          role="status"
          className={copyError ? "text-xs text-amber-200" : "sr-only"}
        >
          {copyError
            ? "Chưa thể sao chép. Bạn có thể chọn địa chỉ máy chủ bên trên."
            : copied
              ? "Đã sao chép địa chỉ máy chủ."
              : ""}
        </p>
        {expanded && (
          <>
            <Separator />
            <dl className="space-y-3">
              <Detail label="Tất cả địa chỉ IPv4" mono>
                {data.addresses.length
                  ? data.addresses.join(" · ")
                  : "Chưa tìm thấy giao diện mạng ngoài loopback"}
              </Detail>
              <Detail label="Dashboard hiện tại" mono>
                {window.location.origin}
              </Detail>
            </dl>
          </>
        )}
      </CardContent>
    </Card>
  );
}

export function QueuesCard({
  data,
  expanded = false,
}: {
  data: ServerStatus;
  expanded?: boolean;
}) {
  const total = data.queues.reduce((sum, queue) => sum + queue.players, 0);
  return (
    <Card className="gap-0 overflow-hidden py-0">
      <CardHeader className="flex flex-row items-center justify-between border-b px-5 py-4">
        <div className="flex items-center gap-2.5">
          <Layers3 className="size-4 text-muted-foreground" />
          <CardTitle className="text-sm font-medium">
            Hàng chờ ghép trận
          </CardTitle>
        </div>
        <Badge variant="secondary">{total} người</Badge>
      </CardHeader>
      <CardContent className="p-0">
        {data.queues.length === 0 ? (
          <EmptyState
            icon={CheckCheck}
            title="Hàng chờ đang trống"
            description="Nhóm tìm trận sẽ xuất hiện khi người chơi bắt đầu ghép trận."
          />
        ) : (
          <div className="divide-y">
            {data.queues.map((queue) => (
              <div key={queue.key} className="space-y-3 px-5 py-4">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <p className="text-sm font-medium">
                      Bản đồ {queue.mapId ?? queue.key.split(":")[0]}
                    </p>
                    <p className="mt-1 text-xs text-muted-foreground">
                      {queue.groups} nhóm ·{" "}
                      {queue.maxPerCamp
                        ? `${queue.maxPerCamp} người / đội`
                        : queue.key}
                    </p>
                  </div>
                  <Badge
                    variant="outline"
                    className="font-normal text-amber-200"
                  >
                    {queue.players} người
                  </Badge>
                </div>
                {expanded && (
                  <>
                    <dl className="grid grid-cols-2 gap-4">
                      <Detail label="Khóa hàng chờ" mono>
                        {queue.key}
                      </Detail>
                      <Detail label="Loại bản đồ">
                        {number(queue.mapType)}
                      </Detail>
                    </dl>
                    {queue.members && (
                      <div className="flex flex-wrap gap-1.5">
                        {queue.members.map((member) => (
                          <Badge
                            key={member.uid}
                            variant="secondary"
                            className="max-w-full gap-2 font-normal"
                          >
                            <span className="truncate">
                              {member.name || `UID ${member.uid}`}
                            </span>
                            <span className="text-muted-foreground">
                              #{member.uid} · Nhóm {member.groupIndex + 1}
                            </span>
                          </Badge>
                        ))}
                      </div>
                    )}
                  </>
                )}
              </div>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  );
}

export function RuntimeCard({
  data,
  expanded = false,
}: {
  data: ServerStatus;
  expanded?: boolean;
}) {
  const runtime = data.runtime;
  return (
    <Card className="gap-4 py-5">
      <CardHeader className="flex flex-row items-center gap-2.5 px-5">
        <Cpu className="size-4 text-muted-foreground" />
        <CardTitle className="text-sm font-medium">
          Tài nguyên máy chủ
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4 px-5">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2 text-xs text-muted-foreground">
            <HardDrive className="size-3.5" />
            Bộ nhớ tiến trình
          </div>
          <span className="font-mono text-sm">{bytes(runtime?.memoryRss)}</span>
        </div>
        <div className="flex items-center justify-between text-xs">
          <span className="text-muted-foreground">
            JavaScript heap đang dùng
          </span>
          <span className="font-mono">{bytes(runtime?.memoryHeapUsed)}</span>
        </div>
        <Separator />
        <div className="flex items-center justify-between text-xs">
          <span className="text-muted-foreground">Chu kỳ phát frame</span>
          <span className="font-mono">{data.tickMs} ms</span>
        </div>
        <div className="flex items-center justify-between text-xs">
          <span className="text-muted-foreground">Node.js</span>
          <span className="font-mono">{runtime?.nodeVersion ?? "—"}</span>
        </div>
        {expanded && (
          <>
            <Separator />
            <dl className="grid grid-cols-2 gap-x-5 gap-y-6">
              <Detail label="Nền tảng">{runtime?.platform ?? "—"}</Detail>
              <Detail label="PID">{number(runtime?.pid)}</Detail>
              <Detail label="Thời gian tiến trình">
                {duration(runtime?.uptime)}
              </Detail>
              <Detail label="Thời gian dashboard">
                {duration(data.uptime)}
              </Detail>
              <Detail label="Thời gian chọn tướng">
                {data.limits ? `${data.limits.pickSeconds} giây` : "—"}
              </Detail>
              <Detail label="Thời gian tải trận">
                {data.limits ? `${data.limits.loadSeconds} giây` : "—"}
              </Detail>
              <Detail label="Mẫu dữ liệu máy chủ">
                {data.generatedAt ? clock(Date.parse(data.generatedAt)) : "—"}
              </Detail>
            </dl>
          </>
        )}
      </CardContent>
    </Card>
  );
}

export function NetworkCard({ data }: { data: ServerStatus }) {
  return (
    <Card className="gap-4 py-5">
      <CardHeader className="flex flex-row items-center gap-2.5 px-5">
        <Network className="size-4 text-muted-foreground" />
        <CardTitle className="text-sm font-medium">
          Kết nối & lưu lượng
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-5 px-5">
        <div>
          <div className="mb-2 flex items-center justify-between text-xs">
            <span className="text-muted-foreground">Kết nối TCP đang mở</span>
            <span className="font-mono">
              {data.connections} / {number(data.limits?.connections)}
            </span>
          </div>
          <Progress
            value={
              data.limits?.connections
                ? Math.min(
                    100,
                    (data.connections / data.limits.connections) * 100,
                  )
                : 0
            }
            className="h-1.5"
            aria-label="Sử dụng giới hạn kết nối TCP"
          />
        </div>
        <Separator />
        <div className="grid grid-cols-2 gap-4">
          <div>
            <p className="mb-2 flex items-center gap-1.5 text-xs text-muted-foreground">
              <ArrowDownLeft className="size-3.5 text-primary" />
              Dữ liệu nhận
            </p>
            <p className="font-mono text-lg">
              {bytes(data.network?.bytesRead)}
            </p>
          </div>
          <div>
            <p className="mb-2 flex items-center gap-1.5 text-xs text-muted-foreground">
              <ArrowUpRight className="size-3.5 text-sky-300" />
              Dữ liệu gửi
            </p>
            <p className="font-mono text-lg">
              {bytes(data.network?.bytesWritten)}
            </p>
          </div>
        </div>
        <p className="text-xs leading-5 text-muted-foreground">
          Lưu lượng cộng dồn của các kết nối TCP hiện đang mở.
        </p>
      </CardContent>
    </Card>
  );
}

export function SystemView({ data }: { data: ServerStatus }) {
  return (
    <div className="grid items-start gap-5 xl:grid-cols-2">
      <div className="space-y-5">
        <ConnectionCard data={data} expanded />
        <NetworkCard data={data} />
      </div>
      <div className="space-y-5">
        <RuntimeCard data={data} expanded />
        <QueuesCard data={data} expanded />
        <p className="flex items-center gap-2 text-xs text-muted-foreground">
          <Server className="size-3.5" />
          Thông tin được đọc trực tiếp từ tiến trình host.
        </p>
      </div>
    </div>
  );
}
