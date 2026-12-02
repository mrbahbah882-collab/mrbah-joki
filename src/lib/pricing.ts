// Logika harga MRBAH Joki — dipakai bersama oleh server (API) dan client
// (kalkulator di landing). Rumus disalin dari situs statis lama:
//   subtotal = harga dasar + (tarif per unit x jumlah)
//   total    = subtotal x pengali kecepatan, dibulatkan ke kelipatan Rp500
// Harga adalah ESTIMASI standar Pematangsiantar, bukan harga mati.

export type SpeedKey = "santai" | "normal" | "express" | "kilat";

export const SPEEDS: Record<SpeedKey, { label: string; mult: number; note: string }> = {
  santai: { label: "Santai", mult: 1, note: "3 hari atau lebih · harga normal" },
  normal: { label: "Normal", mult: 1.25, note: "2 hari · +25%" },
  express: { label: "Express", mult: 1.5, note: "besok jadi · +50%" },
  kilat: { label: "Kilat", mult: 2, note: "hari ini juga · +100%" },
};

export const SPEED_KEYS: SpeedKey[] = ["santai", "normal", "express", "kilat"];

export function isSpeedKey(v: string): v is SpeedKey {
  return (SPEED_KEYS as string[]).includes(v);
}

export function round500(n: number): number {
  return Math.round(n / 500) * 500;
}

export function estimatePrice(base: number, perUnit: number, qty: number, speed: SpeedKey): number {
  const subtotal = base + perUnit * qty;
  return round500(subtotal * SPEEDS[speed].mult);
}

export function formatRupiah(n: number): string {
  return "Rp" + n.toLocaleString("id-ID");
}

export function formatTanggal(date: Date | string): string {
  const d = typeof date === "string" ? new Date(date) : date;
  return d.toLocaleDateString("id-ID", { day: "numeric", month: "long", year: "numeric" });
}
