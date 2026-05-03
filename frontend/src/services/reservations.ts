import {
  ReservationArraySchema,
  ReservationSchema,
  type Reservation,
  type ReservationIn,
  type PassengerIn,
} from "@/types";
import { api } from "./api";

export async function fetchReservations(): Promise<Reservation[]> {
  const { data } = await api.get("/reservations");
  return ReservationArraySchema.parse(data);
}

export async function createReservation(payload: ReservationIn): Promise<Reservation> {
  const { data } = await api.post("/reservations", payload);
  return ReservationSchema.parse(data);
}

export async function cancelReservation(id: string): Promise<Reservation> {
  const { data } = await api.patch(`/reservations/${id}/cancel`);
  return ReservationSchema.parse(data);
}

export async function updateReservation(
  id: string,
  seat_ids: string[],
  passengers: PassengerIn[]
): Promise<Reservation> {
  const { data } = await api.patch(`/reservations/${id}`, { seat_ids, passengers });
  return ReservationSchema.parse(data);
}
