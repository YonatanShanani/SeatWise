import { create } from "zustand";
import type { Reservation } from "@/types";
import { MAX_SEATS } from "@/utils/seatUtils";

interface SessionState {
  selectedSeatIds: string[];
  lastReservation: Reservation | null;
  toggleSeat: (seatId: string) => void;
  clearSelection: () => void;
  setLastReservation: (r: Reservation) => void;
}

export const useSessionStore = create<SessionState>((set) => ({
  selectedSeatIds: [],
  lastReservation: null,

  toggleSeat: (seatId) =>
    set((state) => {
      if (state.selectedSeatIds.includes(seatId)) {
        return { selectedSeatIds: state.selectedSeatIds.filter((id) => id !== seatId) };
      }
      if (state.selectedSeatIds.length >= MAX_SEATS) {
        return state; // cap at MAX_SEATS silently
      }
      return { selectedSeatIds: [...state.selectedSeatIds, seatId] };
    }),

  clearSelection: () => set({ selectedSeatIds: [] }),

  setLastReservation: (r) => set({ lastReservation: r }),
}));
