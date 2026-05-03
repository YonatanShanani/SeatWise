import { Link } from "react-router-dom";
import type { Seat } from "@/types";

interface Props {
  selectedSeats: Seat[];
  onConfirm: () => void;
}

export function SeatSummaryBar({ selectedSeats, onConfirm }: Props) {
  const total = selectedSeats.reduce((sum, s) => sum + s.price, 0);
  const count = selectedSeats.length;

  return (
    <div className="fixed bottom-0 left-0 right-0 bg-white border-t border-gray-200 shadow-lg z-20">
      <div className="max-w-5xl mx-auto px-6 py-3 flex items-center justify-between gap-4">
        {/* Left: count + seat IDs */}
        <div className="min-w-0">
          <p className="text-sm font-semibold text-gray-800">
            {count} seat{count !== 1 ? "s" : ""} selected
          </p>
          <p className="text-xs text-gray-500 truncate">
            {count > 0 ? selectedSeats.map((s) => s.id).join(", ") : "No seats selected"}
          </p>
        </div>

        {/* Center: subtotal */}
        <div className="text-lg font-bold text-navy shrink-0">
          {count > 0 ? `USD ${total.toFixed(2)}` : "-"}
        </div>

        {/* Right: buttons */}
        <div className="flex items-center gap-3 shrink-0">
          <Link to="/reservations">
            <button
              type="button"
              className="px-4 py-2 border border-gray-300 rounded text-sm font-semibold bg-white hover:bg-gray-50 text-gray-700 transition-colors"
            >
              My Reservations
            </button>
          </Link>
          <button
            type="button"
            disabled={count === 0}
            onClick={onConfirm}
            className="px-6 py-2 bg-ctaYellow text-navy font-bold rounded text-sm disabled:opacity-40 disabled:cursor-not-allowed hover:bg-yellow-400 transition-colors"
          >
            Confirm and Continue
          </button>
        </div>
      </div>
    </div>
  );
}
