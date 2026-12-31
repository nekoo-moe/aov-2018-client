import { lazy, Suspense, useState } from "react";
import {
  Activity,
  AlertCircle,
  ArrowUpRight,
  ChevronRight,
  CircleHelp,
  DoorOpen,
  LayoutDashboard,
  LoaderCircle,
  RefreshCw,
  Server,
  ShieldCheck,
  Users,
  Wifi,
  WifiOff,
  Zap,
} from "lucide-react";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Separator } from "@/components/ui/separator";
import { Skeleton } from "@/components/ui/skeleton";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { Overview } from "@/components/overview";
import { PlayersTable } from "@/components/players";
import { RoomDialog, RoomsTable } from "@/components/rooms";
import { SystemView } from "@/components/system";
import { clock } from "@/lib/format";
import { cn } from "@/lib/utils";
import { useServerStatus } from "@/hooks/use-server-status";

const navigation = [
  { id: "overview", label: "Tổng quan", icon: LayoutDashboard },
  { id: "players", label: "Người chơi", icon: Users },
  { id: "rooms", label: "Phòng đấu", icon: DoorOpen },
  { id: "advanced", label: "Thông tin nâng cao", icon: Server },
];
const ActivityChart = lazy(() => import("@/components/activity-chart"));

function HelpDialog() {
  return (
    <Dialog>
      <Tooltip>
        <TooltipTrigger asChild>
          <DialogTrigger asChild>
            <Button
              variant="ghost"
              size="icon"
              className="text-muted-foreground"
              aria-label="Hướng dẫn đọc dashboard"
            >
              <CircleHelp className="size-4" />
            </Button>
          </DialogTrigger>
        </TooltipTrigger>
        <TooltipContent>Hướng dẫn dashboard</TooltipContent>
      </Tooltip>
      <DialogContent className="border border-border p-6 sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>Đọc trạng thái máy chủ</DialogTitle>
          <DialogDescription>
            Dashboard lấy dữ liệu từ máy chủ PC mỗi 2 giây.
          </DialogDescription>
        </DialogHeader>
        <div className="space-y-4 text-sm leading-6 text-muted-foreground">
          <p>
            <strong className="font-medium text-foreground">
              Người chơi trực tuyến
            </strong>{" "}
            là tài khoản đã đăng nhập. Mỗi kết nối TCP thể hiện một socket đang
            mở, bao gồm cả phiên chưa đăng nhập.
          </p>
          <p>
            <strong className="font-medium text-foreground">Phòng đấu</strong>{" "}
            hiển thị tổ đội, phòng tùy chọn và trận ghép. Mở phòng để xem thành
            viên, trạng thái sẵn sàng và tải trận.
          </p>
          <p>
            <strong className="font-medium text-foreground">
              Mã tướng, bản đồ và hạng
            </strong>{" "}
            được hiển thị theo dữ liệu host. Dấu gạch ngang xuất hiện khi host
            chưa cung cấp trường dữ liệu đó.
          </p>
          <p>
            <strong className="font-medium text-foreground">
              Biểu đồ hoạt động
            </strong>{" "}
            ghi lại tối đa 60 mẫu trong phiên mở dashboard hiện tại.
          </p>
        </div>
      </DialogContent>
    </Dialog>
  );
}

function LoadingState() {
  return (
    <div
      className="space-y-5"
      role="status"
      aria-label="Đang tải trạng thái máy chủ"
    >
      <div className="grid grid-cols-2 gap-5">
        {[0, 1].map((key) => (
          <Card key={key}>
            <CardContent className="space-y-4">
              <Skeleton className="h-3 w-28" />
              <Skeleton className="h-9 w-14" />
              <Skeleton className="h-3 w-32" />
            </CardContent>
          </Card>
        ))}
      </div>
      <div className="grid gap-5 xl:grid-cols-[1fr_285px]">
        <Skeleton className="h-80" />
        <Skeleton className="h-80" />
      </div>
      <span className="sr-only">Đang tải dữ liệu…</span>
    </div>
  );
}

export default function App() {
  const [page, setPage] = useState("overview");
  const [selectedRoomId, setSelectedRoomId] = useState<number | null>(null);
  const { data, samples, now, error, refreshing, refresh, receivedAt, stale } =
    useServerStatus();
  const online = data !== null && !stale;
  const currentPage =
    navigation.find((item) => item.id === page) ?? navigation[0];
  const sinceUpdate = receivedAt
    ? Math.max(0, Math.floor((now - receivedAt) / 1000))
    : 0;
  const selectedRoom = data?.rooms.find((room) => room.id === selectedRoomId);
  const counts: Record<string, number | undefined> = {
    players: data?.online,
    rooms: data?.rooms.length,
  };

  return (
    <TooltipProvider delayDuration={300}>
      <div className="min-h-svh">
        <aside className="fixed inset-y-0 left-0 z-30 hidden w-56 flex-col border-r bg-[#141617] lg:flex">
          <div className="flex h-[76px] items-center gap-3 border-b px-6">
            <div className="flex size-8 items-center justify-center rounded-lg border border-primary/25 bg-primary/10 text-primary">
              <Zap className="size-4 fill-primary/20" strokeWidth={1.8} />
            </div>
            <div>
              <p className="text-sm font-semibold tracking-tight">
                AOV{" "}
                <span className="font-normal text-muted-foreground">
                  / Host
                </span>
              </p>
              <p className="mt-0.5 text-[10px] uppercase tracking-[0.16em] text-muted-foreground">
                Máy chủ PC
              </p>
            </div>
          </div>
          <div className="px-3 py-6">
            <nav aria-label="Điều hướng chính" className="space-y-1">
              {navigation.map((item) => (
                <button
                  key={item.id}
                  onClick={() => setPage(item.id)}
                  aria-current={page === item.id ? "page" : undefined}
                  className={cn(
                    "flex h-10 w-full items-center gap-3 rounded-lg px-3 text-[13px] text-muted-foreground transition-colors hover:bg-muted/70 hover:text-foreground focus-visible:outline-2 focus-visible:outline-ring",
                    page === item.id &&
                      "bg-primary/10 text-primary hover:bg-primary/10 hover:text-primary",
                  )}
                >
                  <item.icon className="size-4" strokeWidth={1.7} />
                  <span>{item.label}</span>
                  {counts[item.id] !== undefined && (
                    <span
                      className={cn(
                        "ml-auto min-w-5 rounded px-1 text-center font-mono text-[10px] text-muted-foreground",
                        page === item.id && "text-primary",
                      )}
                    >
                      {counts[item.id]}
                    </span>
                  )}
                </button>
              ))}
            </nav>
          </div>

          <div className="mt-auto border-t p-5">
            <div className="flex items-center gap-2 text-xs">
              <span
                className={cn(
                  "size-1.5 rounded-full",
                  online
                    ? "bg-primary shadow-[0_0_8px_#69d7ae40]"
                    : "bg-amber-300",
                )}
              />
              {online
                ? "Đang nhận dữ liệu"
                : error
                  ? "Mất kết nối host"
                  : "Đang kết nối…"}
            </div>
          </div>
        </aside>
        <div className="lg:pl-56">
          <header className="flex h-[76px] items-center justify-between gap-3 border-b bg-background/90 px-5 sm:px-8">
            <div className="flex items-center gap-2.5 text-xs text-muted-foreground">
              <span className="flex items-center gap-2 text-foreground lg:text-muted-foreground">
                <Server className="size-3.5" />
                <span className="hidden sm:inline">Máy chủ PC</span>
                <span className="sm:hidden">AOV Host</span>
              </span>
              <ChevronRight className="size-3" />
              <span className="text-foreground">{currentPage.label}</span>
            </div>
            <div className="flex items-center gap-2 sm:gap-4">
              <Badge
                variant="outline"
                className={cn(
                  "gap-1.5 rounded-full border-primary/20 bg-primary/5 px-2.5 py-1 font-normal text-primary",
                  !online &&
                    "border-amber-300/20 bg-amber-300/5 text-amber-200",
                )}
              >
                {online ? (
                  <Wifi className="size-3" />
                ) : error ? (
                  <WifiOff className="size-3" />
                ) : (
                  <LoaderCircle className="size-3 animate-spin" />
                )}
                <span className="hidden sm:inline">
                  {online
                    ? "Đang hoạt động"
                    : error
                      ? "Chưa kết nối"
                      : "Đang kết nối"}
                </span>
                <span className="sm:hidden">
                  {online ? "Trực tiếp" : "Đang chờ"}
                </span>
              </Badge>
              <Separator
                orientation="vertical"
                className="hidden h-5 sm:block"
              />
              <HelpDialog />
            </div>
          </header>
          <main className="mx-auto max-w-[1720px] px-4 pb-8 pt-6 sm:px-8 sm:pt-8">
            <div className="mb-6 flex flex-wrap items-start justify-between gap-4">
              <div>
                <h1 className="text-2xl font-semibold tracking-[-0.04em] sm:text-[28px]">
                  {page === "overview"
                    ? "Tổng quan máy chủ"
                    : page === "players"
                      ? "Người chơi trực tuyến"
                      : page === "rooms"
                        ? "Phòng đấu"
                        : "Thông tin nâng cao"}
                </h1>
                <p className="mt-2 text-xs leading-5 text-muted-foreground">
                  {page === "overview"
                    ? "Người chơi, phòng đấu và kết nối với máy chủ PC."
                    : page === "players"
                      ? "Theo dõi những người chơi đang kết nối."
                      : page === "rooms"
                        ? "Xem các phòng đang mở và thành viên trong phòng."
                        : "Địa chỉ mạng, tài nguyên tiến trình và cấu hình vận hành."}
                </p>
              </div>
              <Button
                variant="outline"
                className="mt-1 h-9 gap-2 bg-card px-3 text-xs"
                onClick={refresh}
                disabled={refreshing}
              >
                <RefreshCw
                  className={cn("size-3.5", refreshing && "animate-spin")}
                />
                Làm mới
              </Button>
            </div>
            {error && (
              <Alert className="mb-5 border-amber-300/20 bg-amber-300/5 text-amber-100">
                <AlertCircle className="size-4" />
                <AlertTitle>
                  {data ? "Kết nối bị gián đoạn" : "Chưa kết nối được máy chủ"}
                </AlertTitle>
                <AlertDescription className="text-amber-100/70">
                  <div className="flex w-full flex-wrap items-center justify-between gap-3">
                    <p>
                      {error}
                      {data
                        ? ` Đang hiển thị mẫu cuối lúc ${clock(receivedAt!)}.`
                        : " Kiểm tra tiến trình host và thử kết nối lại."}
                    </p>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={refresh}
                      disabled={refreshing}
                      className="border-amber-300/20 bg-transparent text-xs text-amber-100"
                    >
                      Thử lại
                      <ArrowUpRight className="size-3" />
                    </Button>
                  </div>
                </AlertDescription>
              </Alert>
            )}
            {!data && !error && <LoadingState />}
            {!data && error && (
              <Card className="quiet-grid mt-5 border-dashed">
                <CardContent className="flex min-h-72 flex-col items-center justify-center py-12 text-center">
                  <WifiOff
                    className="mb-5 size-8 text-muted-foreground"
                    strokeWidth={1.2}
                  />
                  <p className="text-base font-medium">Đang chờ máy chủ PC</p>
                  <p className="mt-2 max-w-md text-xs leading-6 text-muted-foreground">
                    Dashboard sẽ tự kết nối lại mỗi 2 giây. Trạng thái trực tiếp
                    sẽ xuất hiện khi API máy chủ phản hồi.
                  </p>
                  <Button
                    className="mt-6 text-xs"
                    onClick={refresh}
                    disabled={refreshing}
                  >
                    {refreshing && (
                      <LoaderCircle className="size-3.5 animate-spin" />
                    )}
                    Kết nối lại
                  </Button>
                </CardContent>
              </Card>
            )}
            {data && (
              <>
                <Tabs value={page} onValueChange={setPage} className="gap-5">
                  <div className="flex flex-wrap items-center justify-between gap-3 border-b pb-3">
                    <TabsList variant="line" className="h-8 gap-3 p-0 sm:gap-5">
                      {navigation.map((item) => (
                        <TabsTrigger
                          key={item.id}
                          value={item.id}
                          className="gap-1.5 px-0 pb-1 text-xs data-active:text-primary sm:text-[13px]"
                        >
                          <item.icon className="hidden size-3.5 sm:block" />
                          <span className="sm:hidden">
                            {item.id === "advanced" ? "Nâng cao" : item.label}
                          </span>
                          <span className="hidden sm:inline">{item.label}</span>
                        </TabsTrigger>
                      ))}
                    </TabsList>
                    <div className="flex items-center gap-1.5 text-[10px] text-muted-foreground">
                      <Activity
                        className={cn("size-3", !stale && "text-primary")}
                      />
                      {stale
                        ? `Dữ liệu cũ · ${sinceUpdate} giây trước`
                        : "Tự cập nhật mỗi 2 giây"}
                    </div>
                  </div>
                  <TabsContent value="overview">
                    <Overview
                      data={data}
                      now={now}
                      onRoom={setSelectedRoomId}
                    />
                  </TabsContent>
                  <TabsContent value="players">
                    <PlayersTable
                      players={data.players}
                      now={now}
                      onRoom={setSelectedRoomId}
                    />
                  </TabsContent>
                  <TabsContent value="rooms">
                    <RoomsTable
                      rooms={data.rooms}
                      onSelect={setSelectedRoomId}
                    />
                  </TabsContent>
                  <TabsContent value="advanced">
                    <div className="space-y-5">
                      <SystemView data={data} />
                      <Suspense fallback={<Skeleton className="h-80" />}>
                        <ActivityChart data={data} samples={samples} />
                      </Suspense>
                      <PlayersTable
                        players={data.players}
                        now={now}
                        onRoom={setSelectedRoomId}
                        advanced
                      />
                      <RoomsTable
                        rooms={data.rooms}
                        onSelect={setSelectedRoomId}
                        advanced
                      />
                    </div>
                  </TabsContent>
                </Tabs>
              </>
            )}
            <footer className="mt-7 flex flex-wrap items-center justify-between gap-2 text-[10px] text-muted-foreground/70">
              <span className="flex items-center gap-1.5">
                <ShieldCheck className="size-3" />
                AOV · Máy chủ PC cục bộ
              </span>
              <span>
                {receivedAt
                  ? `Cập nhật ${clock(receivedAt)} · ${stale ? "Đang chờ kết nối" : `${sinceUpdate} giây trước`}`
                  : "Chưa nhận dữ liệu"}
              </span>
            </footer>
          </main>
        </div>
      </div>
      <RoomDialog
        key={selectedRoomId}
        room={selectedRoom}
        selectedId={selectedRoomId}
        onClose={() => setSelectedRoomId(null)}
      />
    </TooltipProvider>
  );
}
