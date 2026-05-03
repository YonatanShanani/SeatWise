import { useEffect } from "react";
import { Link, Navigate } from "react-router-dom";
import { useSessionStore } from "@/store/sessionStore";

export default function ConfirmationPage() {
  const { lastReservation, clearSelection } = useSessionStore();

  // Clear selected seats here, after CheckoutPage has already unmounted.
  // Doing it in useCreateReservation's onSuccess would trigger CheckoutPage's
  // empty-seat guard while it's still mounted, overwriting the navigation.
  useEffect(() => {
    clearSelection();
  }, [clearSelection]);

  if (!lastReservation) {
    return <Navigate to="/" replace />;
  }

  const r = lastReservation;

  return (
    <div className="min-h-screen bg-pageBg flex flex-col">
      {/* Header */}
      <header className="bg-navy text-white px-6 py-4 shadow-md">
        <Link to="/" className="text-2xl font-bold tracking-tight">
          ✈ SeatWise
        </Link>
      </header>

      {/* Content */}
      <div className="flex-1 flex items-center justify-center px-4 py-12">
        <div className="bg-white rounded-xl shadow-sm p-8 max-w-lg w-full">
          {/* Green checkmark */}
          <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-5">
            <svg
              className="w-8 h-8 text-green-600"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M5 13l4 4L19 7"
              />
            </svg>
          </div>

          <h1 className="text-2xl font-bold text-gray-900 text-center mb-1">
            Booking Confirmed!
          </h1>
          <p className="text-sm text-gray-500 text-center mb-6">
            Your seat reservation is complete.
          </p>

          {/* Booking details */}
          <div className="bg-gray-50 rounded-lg p-4 space-y-2 text-sm mb-6">
            <div className="flex justify-between">
              <span className="text-gray-500">Booking ID</span>
              <span className="font-mono text-xs text-gray-700">{r.id.slice(0, 8)}…</span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-500">Flight</span>
              <span className="font-medium text-gray-800">{r.flight_id}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-500">Date</span>
              <span className="text-gray-700">
                {new Date(r.booking_date).toLocaleDateString(undefined, {
                  year: "numeric",
                  month: "long",
                  day: "numeric",
                })}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-500">Seats</span>
              <div className="flex gap-1 flex-wrap justify-end">
                {r.seats.map((s) => (
                  <span
                    key={s}
                    className="px-1.5 py-0.5 bg-navy text-white text-[10px] font-bold rounded"
                  >
                    {s}
                  </span>
                ))}
              </div>
            </div>
            <div className="flex justify-between border-t border-gray-200 pt-2 mt-2">
              <span className="font-semibold text-gray-700">Total paid</span>
              <span className="font-bold text-navy text-base">
                USD {r.total_price.toFixed(2)}
              </span>
            </div>
          </div>

          {/* Passengers */}
          {r.passengers.length > 0 && (
            <div className="mb-6">
              <h2 className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-2">
                Passengers
              </h2>
              <ul className="space-y-1">
                {r.passengers.map((p) => (
                  <li key={p.id} className="text-sm text-gray-700 flex justify-between">
                    <span>{p.name}</span>
                    <span className="text-gray-400 capitalize">{p.type}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}

          {/* Actions */}
          <div className="flex gap-3">
            <Link to="/reservations" className="flex-1">
              <button
                type="button"
                className="w-full py-2.5 border border-navy text-navy font-semibold rounded text-sm hover:bg-blue-50 transition-colors"
              >
                My Reservations
              </button>
            </Link>
            <Link to="/" className="flex-1">
              <button
                type="button"
                className="w-full py-2.5 bg-ctaYellow text-navy font-bold rounded text-sm hover:bg-yellow-400 transition-colors"
              >
                Start New Booking
              </button>
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
