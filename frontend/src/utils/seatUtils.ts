import type { SeatType } from "@/types";

export const PRICE_MAP: Record<SeatType, number> = {
  window: 200,
  aisle: 100,
  middle: 150,
};

export const COLS = ["A", "B", "C", "D", "E", "F"] as const;
export const LEFT_COLS = ["A", "B", "C"] as const;
export const RIGHT_COLS = ["D", "E", "F"] as const;
export const ROWS = Array.from({ length: 10 }, (_, i) => i + 1);
export const MAX_SEATS = 9;
export const FLIGHT_ID = "SW001";

export function colToType(col: string): SeatType {
  if (col === "A" || col === "F") return "window";
  if (col === "C" || col === "D") return "aisle";
  return "middle";
}

export function seatPrice(seatId: string): number {
  return PRICE_MAP[colToType(seatId.slice(-1))];
}

export function formatPrice(cents: number): string {
  return `USD ${cents.toFixed(2)}`;
}
