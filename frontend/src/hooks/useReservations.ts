import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useNavigate } from "react-router-dom";
import {
  cancelReservation,
  createReservation,
  fetchReservations,
  updateReservation,
} from "@/services/reservations";
import { useSessionStore } from "@/store/sessionStore";
import type { PassengerIn, ReservationIn } from "@/types";

export function useReservations() {
  return useQuery({
    queryKey: ["reservations"],
    queryFn: fetchReservations,
  });
}

export function useCreateReservation() {
  const queryClient = useQueryClient();
  const navigate = useNavigate();
  const { setLastReservation } = useSessionStore();

  return useMutation({
    mutationFn: (payload: ReservationIn) => createReservation(payload),
    onSuccess: (reservation) => {
      setLastReservation(reservation);
      navigate("/confirmation");
      // clearSelection() is intentionally NOT called here.
      // Calling it here triggers CheckoutPage's empty-seat guard before it unmounts,
      // which fires <Navigate to="/" replace> and overwrites the /confirmation navigation.
      // ConfirmationPage calls clearSelection() in a useEffect after it mounts.
      queryClient.invalidateQueries({ queryKey: ["seats"] });
    },
  });
}

export function useCancelReservation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: string) => cancelReservation(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["reservations"] });
      queryClient.invalidateQueries({ queryKey: ["seats"] });
    },
  });
}

export function useUpdateReservation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, seat_ids, passengers }: { id: string; seat_ids: string[]; passengers: PassengerIn[] }) =>
      updateReservation(id, seat_ids, passengers),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["reservations"] });
      queryClient.invalidateQueries({ queryKey: ["seats"] });
    },
  });
}
