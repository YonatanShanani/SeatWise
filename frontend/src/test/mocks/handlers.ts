import { http, HttpResponse } from "msw";
import type { SeatType } from "@/types";
import { COLS, ROWS } from "@/utils/seatUtils";

const colToType = (col: string): SeatType => {
  if (col === "A" || col === "F") return "window";
  if (col === "C" || col === "D") return "aisle";
  return "middle";
};
const colToPrice = (col: string) => {
  const t = colToType(col);
  return t === "window" ? 200 : t === "aisle" ? 100 : 150;
};

export const mockSeats = ROWS.flatMap((row) =>
  COLS.map((col) => ({
    id: `${row}${col}`,
    row,
    col,
    type: colToType(col),
    price: colToPrice(col),
    status: "available" as const,
  }))
);

export const mockReservation = {
  id: "test-uuid-1234-5678-abcd",
  booking_date: "2026-05-03T10:00:00Z",
  flight_id: "SW001",
  seats: ["1A"],
  passengers: [
    { id: "pass-uuid-1", name: "Test User", dob: "1990-01-01", phone: "123456789", type: "adult" },
  ],
  total_price: 200,
  status: "active" as const,
};

export const handlers = [
  http.get("/api/seats", () => {
    return HttpResponse.json(mockSeats);
  }),

  http.post("/api/reservations", () => {
    return HttpResponse.json(mockReservation, { status: 201 });
  }),

  http.get("/api/reservations", () => {
    return HttpResponse.json([mockReservation]);
  }),

  http.patch("/api/reservations/:id/cancel", ({ params }) => {
    return HttpResponse.json({ ...mockReservation, id: params.id, status: "cancelled" });
  }),
];
