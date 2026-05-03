import { Link } from "react-router-dom";
import { ReservationsTable } from "@/components/ReservationsTable";
import { useReservations } from "@/hooks/useReservations";

export default function ReservationsPage() {
  const { data: reservations = [], isLoading, isError } = useReservations();

  return (
    <div className="min-h-screen bg-pageBg flex flex-col">
      {/* Header */}
      <header className="bg-navy text-white px-6 py-4 shadow-md">
        <div className="max-w-5xl mx-auto flex items-center justify-between">
          <Link to="/" className="text-2xl font-bold tracking-tight">
            ✈ SeatWise
          </Link>
          <span className="text-sm opacity-80">My Reservations</span>
        </div>
      </header>

      {/* Content */}
      <div className="max-w-5xl mx-auto w-full px-6 py-8 flex-1">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">My Reservations</h1>
            <p className="text-sm text-gray-500 mt-1">
              {reservations.length} booking{reservations.length !== 1 ? "s" : ""}
            </p>
          </div>
          <Link to="/">
            <button
              type="button"
              className="px-4 py-2 bg-ctaYellow text-navy font-bold rounded text-sm hover:bg-yellow-400 transition-colors"
            >
              + New Booking
            </button>
          </Link>
        </div>

        <div className="bg-white rounded-lg shadow-sm border border-gray-100 overflow-hidden">
          {isLoading ? (
            <div className="py-16 text-center text-gray-400">Loading reservations…</div>
          ) : isError ? (
            <div className="py-16 text-center text-red-400">
              Failed to load reservations.
            </div>
          ) : (
            <ReservationsTable reservations={reservations} />
          )}
        </div>
      </div>
    </div>
  );
}
