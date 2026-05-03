import { useMemo } from "react";
import { useNavigate } from "react-router-dom";
import { SeatLegend } from "@/components/SeatMap/SeatLegend";
import { SeatMap } from "@/components/SeatMap/SeatMap";
import { SeatSummaryBar } from "@/components/SeatSummaryBar";
import { useSeats } from "@/hooks/useSeats";
import { useSessionStore } from "@/store/sessionStore";
import type { Seat } from "@/types";

export default function SeatMapPage() {
  const { data: seats = [], isLoading, isError } = useSeats();
  const { selectedSeatIds, toggleSeat } = useSessionStore();
  const navigate = useNavigate();

  const seatMap = useMemo(
    () => Object.fromEntries(seats.map((s) => [s.id, s])),
    [seats]
  );

  const selectedSeats = useMemo(
    () =>
      selectedSeatIds
        .map((id) => seatMap[id])
        .filter((s): s is Seat => s !== undefined),
    [selectedSeatIds, seatMap]
  );

  if (isLoading) {
    return (
      <div className="min-h-screen bg-pageBg flex items-center justify-center">
        <p className="text-gray-500">Loading seat map…</p>
      </div>
    );
  }

  if (isError) {
    return (
      <div className="min-h-screen bg-pageBg flex items-center justify-center">
        <p className="text-red-500">Failed to load seats. Is the backend running?</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-pageBg flex flex-col">
      {/* Header */}
      <header className="bg-navy text-white px-6 py-4 flex items-center justify-between shadow-md">
        <div className="flex items-center gap-3">
          <span className="text-2xl font-bold tracking-tight">✈ SeatWise</span>
        </div>
        <div className="text-sm opacity-80">Departure → Destination · Flight {seats.length > 0 ? "SW001" : ""}</div>
      </header>

      {/* Page title */}
      <div className="max-w-5xl mx-auto w-full px-6 py-6">
        <h1 className="text-2xl font-bold text-gray-900">Select your Seats</h1>
        <p className="text-sm text-gray-500 mt-1">Departure – Destination</p>
      </div>

      {/* Info banner */}
      <div className="max-w-5xl mx-auto w-full px-6 mb-4">
        <div className="bg-blue-50 border border-blue-200 rounded px-4 py-3 text-sm text-blue-700">
          <strong>How to select your seat:</strong> Click on any available (green) seat to select it.
          Hover over a seat to see its type and price. You can select up to 9 seats.
        </div>
      </div>

      {/* Main two-column layout */}
      <div className="max-w-5xl mx-auto w-full px-6 pb-32 flex gap-8 flex-1">
        {/* Left: aircraft seat map */}
        <div className="flex-1 bg-white rounded-lg shadow-sm p-6 flex justify-center items-start">
          <SeatMap
            seats={seats}
            selectedIds={selectedSeatIds}
            onToggle={toggleSeat}
          />
        </div>

        {/* Right: legend */}
        <div className="w-56 shrink-0">
          <SeatLegend />
        </div>
      </div>

      {/* Sticky bottom summary bar */}
      <SeatSummaryBar
        selectedSeats={selectedSeats}
        onConfirm={() => navigate("/checkout")}
      />
    </div>
  );
}
