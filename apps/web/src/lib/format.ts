export const shortHash = (value: string, size = 8) => (value.length <= size * 2 ? value : `${value.slice(0, size)}…${value.slice(-4)}`);

export const shortAddress = (address: string) => `${address.slice(0, 10)}…${address.slice(-6)}`;

export const formatQor = (uqor: bigint) => `${(Number(uqor) / 1e6).toLocaleString("en-US", { maximumFractionDigits: 4 })} QOR`;

export function formatTime(iso: string) {
  if (!iso) return "—";
  const date = new Date(iso);
  return Number.isNaN(date.getTime())
    ? "—"
    : date.toLocaleString("en-GB", { day: "2-digit", month: "short", hour: "2-digit", minute: "2-digit", second: "2-digit" });
}

export const errorMessage = (err: unknown) => (err instanceof Error ? err.message : String(err));
