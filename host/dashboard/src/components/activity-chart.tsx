import { Activity, ArrowDownLeft, ArrowUpRight, Radio } from "lucide-react";
import { Area, AreaChart, CartesianGrid, XAxis, YAxis } from "recharts";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
  type ChartConfig,
} from "@/components/ui/chart";
import { bytes, clock } from "@/lib/format";
import type { Sample, ServerStatus } from "@/types";
const chartConfig = {
  connections: { label: "Kết nối TCP", color: "#69d7ae" },
  online: { label: "Người chơi", color: "#7c9ce8" },
} satisfies ChartConfig;

export default function ActivityChart({
  samples,
  data,
}: {
  samples: Sample[];
  data: ServerStatus;
}) {
  return (
    <Card className="gap-4 overflow-hidden py-5">
      <CardHeader className="flex flex-row flex-wrap items-center justify-between gap-3 px-5">
        <div className="flex items-center gap-2.5">
          <Activity className="size-4 text-muted-foreground" />
          <CardTitle className="text-sm font-medium">
            Hoạt động kết nối
          </CardTitle>
        </div>
        <div className="flex gap-4 text-[11px] text-muted-foreground">
          <span className="flex items-center gap-1.5">
            <span className="size-1.5 rounded-full bg-primary" />
            Kết nối TCP
          </span>
          <span className="flex items-center gap-1.5">
            <span className="size-1.5 rounded-full bg-[#7c9ce8]" />
            Người chơi
          </span>
        </div>
      </CardHeader>
      <CardContent className="px-3">
        {samples.length < 2 ? (
          <div className="quiet-grid flex h-52 items-center justify-center rounded-md text-xs text-muted-foreground">
            <Radio className="mr-2 size-3.5 animate-pulse" />
            Đang thu thập mẫu kết nối…
          </div>
        ) : (
          <ChartContainer
            config={chartConfig}
            className="h-52 w-full"
            aria-label="Biểu đồ kết nối TCP và người chơi theo thời gian"
          >
            <AreaChart
              data={samples}
              margin={{ top: 10, right: 12, bottom: 0, left: -14 }}
              accessibilityLayer
            >
              <defs>
                <linearGradient
                  id="connections-fill"
                  x1="0"
                  y1="0"
                  x2="0"
                  y2="1"
                >
                  <stop
                    offset="0%"
                    stopColor="var(--color-connections)"
                    stopOpacity={0.19}
                  />
                  <stop
                    offset="100%"
                    stopColor="var(--color-connections)"
                    stopOpacity={0.01}
                  />
                </linearGradient>
              </defs>
              <CartesianGrid
                vertical={false}
                strokeDasharray="3 4"
                stroke="#2b3032"
              />
              <XAxis
                dataKey="time"
                type="number"
                domain={["dataMin", "dataMax"]}
                tickFormatter={clock}
                minTickGap={60}
                tickLine={false}
                axisLine={false}
                tickMargin={12}
                fontSize={10}
              />
              <YAxis
                allowDecimals={false}
                domain={[0, (max: number) => Math.max(2, max + 1)]}
                tickLine={false}
                axisLine={false}
                tickMargin={10}
                fontSize={10}
                width={42}
              />
              <ChartTooltip
                content={
                  <ChartTooltipContent
                    labelFormatter={(value) => clock(Number(value))}
                  />
                }
              />
              <Area
                className="chart-line"
                type="stepAfter"
                dataKey="connections"
                stroke="var(--color-connections)"
                strokeWidth={2}
                fill="url(#connections-fill)"
                isAnimationActive={false}
              />
              <Area
                type="stepAfter"
                dataKey="online"
                stroke="var(--color-online)"
                strokeWidth={1.5}
                fill="transparent"
                strokeDasharray="4 4"
                isAnimationActive={false}
              />
            </AreaChart>
          </ChartContainer>
        )}
      </CardContent>
      <div className="mx-5 flex flex-wrap items-center justify-between gap-2 border-t pt-4 text-[11px] text-muted-foreground">
        <span>{samples.length} mẫu · Tối đa 2 phút gần nhất</span>
        <span className="flex gap-4">
          <span className="flex items-center gap-1.5">
            <ArrowDownLeft className="size-3 text-primary" />
            {bytes(data.network?.bytesRead)}
          </span>
          <span className="flex items-center gap-1.5">
            <ArrowUpRight className="size-3 text-[#7c9ce8]" />
            {bytes(data.network?.bytesWritten)}
          </span>
        </span>
      </div>
    </Card>
  );
}
