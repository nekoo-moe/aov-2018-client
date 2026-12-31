import type { RoomKind, RoomPhase } from "@/types";

const numberFormatter = new Intl.NumberFormat("vi-VN");
export const number = (value: number | undefined | null) =>
  value == null ? "—" : numberFormatter.format(value);

export function duration(seconds: number | undefined) {
  if (seconds == null || !Number.isFinite(seconds)) return "—";
  const total = Math.max(0, Math.floor(seconds));
  if (total >= 86400)
    return `${Math.floor(total / 86400)} ngày ${Math.floor((total % 86400) / 3600)} giờ`;
  if (total >= 3600)
    return `${Math.floor(total / 3600)} giờ ${Math.floor((total % 3600) / 60)} phút`;
  if (total >= 60) return `${Math.floor(total / 60)} phút ${total % 60} giây`;
  return `${total} giây`;
}

export function bytes(value: number | undefined) {
  if (value == null || !Number.isFinite(value)) return "—";
  if (value < 1024) return `${number(value)} B`;
  if (value < 1024 ** 2)
    return `${(value / 1024).toLocaleString("vi-VN", { maximumFractionDigits: 1 })} KB`;
  return `${(value / 1024 ** 2).toLocaleString("vi-VN", { maximumFractionDigits: 1 })} MB`;
}

export const clock = (time: number) =>
  new Date(time).toLocaleTimeString("vi-VN", {
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
  });
export const phaseLabels: Record<RoomPhase, string> = {
  lobby: "Chờ vào trận",
  pick: "Chọn tướng",
  load: "Đang tải",
  fight: "Trong trận",
  finished: "Kết thúc",
};
export const kindLabels: Record<RoomKind, string> = {
  custom: "Tùy chọn",
  party: "Tổ đội",
  match: "Ghép trận",
};

export function preferredAddress(addresses: string[]) {
  return (
    addresses.find((address) => /^192\.168\./.test(address)) ??
    addresses.find((address) => /^10\./.test(address)) ??
    addresses.find((address) => /^172\.(1[6-9]|2\d|3[01])\./.test(address)) ??
    addresses[0]
  );
}
