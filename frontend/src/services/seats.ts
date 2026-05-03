import { SeatArraySchema, type Seat } from "@/types";
import { api } from "./api";

export async function fetchSeats(): Promise<Seat[]> {
  const { data } = await api.get("/seats");
  return SeatArraySchema.parse(data);
}
