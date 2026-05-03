import { z } from "zod";

// ── Domain types ──────────────────────────────────────────────────────────────

export type SeatStatus = "available" | "reserved";
export type SeatType = "window" | "aisle" | "middle";
export type PassengerType = "adult" | "child" | "infant";
export type BookingStatus = "active" | "cancelled";

export interface Seat {
  id: string;
  row: number;
  col: string;
  type: SeatType;
  price: number;
  status: SeatStatus;
}

export interface Passenger {
  id: string;
  name: string;
  dob: string;
  phone: string;
  type: PassengerType;
}

export interface Reservation {
  id: string;
  booking_date: string;
  flight_id: string;
  seats: string[];
  passengers: Passenger[];
  total_price: number;
  status: BookingStatus;
}

export interface PassengerIn {
  name: string;
  dob: string;
  phone: string;
  type: PassengerType;
}

export interface ReservationIn {
  flight_id: string;
  seat_ids: string[];
  passengers: PassengerIn[];
}

// ── Zod schemas (runtime API response validation) ─────────────────────────────

export const SeatSchema = z.object({
  id: z.string(),
  row: z.number(),
  col: z.string(),
  type: z.enum(["window", "aisle", "middle"]),
  price: z.number(),
  status: z.enum(["available", "reserved"]),
});

export const SeatArraySchema = z.array(SeatSchema);

export const PassengerSchema = z.object({
  id: z.string(),
  name: z.string(),
  dob: z.string(),
  phone: z.string(),
  type: z.enum(["adult", "child", "infant"]),
});

export const ReservationSchema = z.object({
  id: z.string(),
  booking_date: z.string(),
  flight_id: z.string(),
  seats: z.array(z.string()),
  passengers: z.array(PassengerSchema),
  total_price: z.number(),
  status: z.enum(["active", "cancelled"]),
});

export const ReservationArraySchema = z.array(ReservationSchema);
