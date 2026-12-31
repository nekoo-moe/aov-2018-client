import { useCallback, useEffect, useState } from "react";
import type { Sample, ServerStatus } from "@/types";

interface LiveState {
  data: ServerStatus | null;
  samples: Sample[];
  receivedAt: number | null;
  error: string | null;
}

function validateStatus(value: unknown): value is ServerStatus {
  if (typeof value !== "object" || value === null) return false;
  const status = value as Partial<ServerStatus>;
  return (
    typeof status.connections === "number" &&
    typeof status.online === "number" &&
    typeof status.tickMs === "number" &&
    typeof status.tcpPort === "number" &&
    typeof status.uptime === "number" &&
    Array.isArray(status.addresses) &&
    Array.isArray(status.players) &&
    Array.isArray(status.rooms) &&
    Array.isArray(status.queues)
  );
}

export function useServerStatus() {
  const [request, setRequest] = useState(0);
  const [refreshing, setRefreshing] = useState(false);
  const [state, setState] = useState<LiveState>({
    data: null,
    samples: [],
    receivedAt: null,
    error: null,
  });
  const [now, setNow] = useState(Date.now);

  useEffect(() => {
    const timer = window.setInterval(() => setNow(Date.now()), 1000);
    return () => window.clearInterval(timer);
  }, []);

  useEffect(() => {
    const controller = new AbortController();
    let disposed = false;
    let nextPoll: number | undefined;
    const timeout = window.setTimeout(() => controller.abort(), 8000);
    setRefreshing(true);

    async function poll() {
      try {
        const response = await fetch("/api/status", {
          cache: "no-store",
          signal: controller.signal,
          headers: { Accept: "application/json" },
        });
        if (!response.ok)
          throw new Error(`Máy chủ trả về lỗi HTTP ${response.status}.`);
        const data: unknown = await response.json();
        if (!validateStatus(data))
          throw new Error("Dữ liệu trạng thái máy chủ chưa đúng định dạng.");
        if (disposed) return;
        const receivedAt = Date.now();
        setState((previous) => ({
          data,
          receivedAt,
          error: null,
          samples: [
            ...previous.samples,
            {
              time: receivedAt,
              connections: data.connections,
              online: data.online,
            },
          ].slice(-60),
        }));
      } catch (error) {
        if (disposed) return;
        const message = controller.signal.aborted
          ? "Máy chủ chưa phản hồi sau 8 giây."
          : error instanceof Error
            ? error.message
            : "Không thể kết nối tới máy chủ.";
        setState((previous) => ({ ...previous, error: message }));
      } finally {
        window.clearTimeout(timeout);
        if (!disposed) {
          setRefreshing(false);
          nextPoll = window.setTimeout(
            () => setRequest((value) => value + 1),
            2000,
          );
        }
      }
    }

    void poll();
    return () => {
      disposed = true;
      controller.abort();
      window.clearTimeout(timeout);
      window.clearTimeout(nextPoll);
    };
  }, [request]);

  const refresh = useCallback(() => setRequest((value) => value + 1), []);
  const stale =
    state.receivedAt !== null &&
    (state.error !== null || now - state.receivedAt > 6500);
  return { ...state, now, refreshing, refresh, stale };
}
