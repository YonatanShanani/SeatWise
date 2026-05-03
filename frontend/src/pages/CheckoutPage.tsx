import { Link, Navigate } from "react-router-dom";
import { CheckoutForm } from "@/components/CheckoutForm";
import { useSessionStore } from "@/store/sessionStore";

export default function CheckoutPage() {
  const { selectedSeatIds } = useSessionStore();

  if (selectedSeatIds.length === 0) {
    return <Navigate to="/" replace />;
  }

  return (
    <div className="min-h-screen bg-pageBg flex flex-col">
      {/* Header */}
      <header className="bg-navy text-white px-6 py-4 shadow-md">
        <div className="max-w-3xl mx-auto flex items-center justify-between">
          <Link to="/" className="text-2xl font-bold tracking-tight">
            ✈ SeatWise
          </Link>
          <span className="text-sm opacity-80">Step 2 of 3 - Passenger Details</span>
        </div>
      </header>

      {/* Content */}
      <div className="max-w-3xl mx-auto w-full px-6 py-8 flex-1">
        <div className="flex items-center gap-3 mb-6">
          <Link
            to="/"
            className="text-sm text-navy hover:underline font-medium"
          >
            ← Back to seat map
          </Link>
        </div>

        <h1 className="text-2xl font-bold text-gray-900 mb-1">Enter your information</h1>
        <p className="text-sm text-gray-500 mb-6">
          Booking {selectedSeatIds.length} seat{selectedSeatIds.length !== 1 ? "s" : ""}:{" "}
          <span className="font-medium text-gray-700">{selectedSeatIds.join(", ")}</span>
        </p>

        <CheckoutForm selectedSeatIds={selectedSeatIds} />
      </div>
    </div>
  );
}
