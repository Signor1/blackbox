export const shortHash = (value: string, size = 8) => (value.length <= size * 2 ? value : `${value.slice(0, size)}…${value.slice(-4)}`);

export const shortAddress = (address: string) => `${address.slice(0, 10)}…${address.slice(-6)}`;

export const formatQor = (uqor: bigint) => `${(Number(uqor) / 1e6).toLocaleString("en-US", { maximumFractionDigits: 4 })} QOR`;

export function formatTime(iso: string) {
  if (!iso) return "Unknown";
  const date = new Date(iso);
  return Number.isNaN(date.getTime())
    ? "Unknown"
    : date.toLocaleString("en-GB", { day: "2-digit", month: "short", hour: "2-digit", minute: "2-digit", second: "2-digit" });
}

export const errorMessage = (err: unknown) => (err instanceof Error ? err.message : String(err));

export function describeInput(key: string, value: string | number | boolean): { label: string; value: string; mono: boolean } {
  const isUqor = /Uqor$/.test(key);
  const words = key.replace(/Uqor$/, "").replace(/([a-z])([A-Z])/g, "$1 $2").toLowerCase();
  const label = words.charAt(0).toUpperCase() + words.slice(1);
  if (isUqor && /^\d+$/.test(String(value))) return { label, value: formatQor(BigInt(String(value))), mono: false };
  const text = String(value);
  return { label, value: text, mono: /^(qor1|0x)/.test(text) };
}
