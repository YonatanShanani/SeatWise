import type { Seat } from "@/types";

interface Props {
  seat: Seat;
  isSelected: boolean;
  onToggle: (id: string) => void;
}

export function SeatCell({ seat, isSelected, onToggle }: Props) {
  const isReserved = seat.status === "reserved";

  const stateClass = isReserved
    ? "bg-seatGray text-gray-400 cursor-not-allowed opacity-60"
    : isSelected
      ? "bg-seatBlue text-white ring-2 ring-ctaYellow ring-offset-1"
      : "bg-seatGreen text-white hover:bg-green-700";

  return (
    <div className="relative group">
      <button
        type="button"
        disabled={isReserved}
        onClick={() => !isReserved && onToggle(seat.id)}
        className={`w-8 h-8 rounded-sm text-[10px] font-semibold flex items-center justify-center transition-colors duration-150 ${stateClass}`}
        aria-label={`Seat ${seat.id} - ${seat.type}, $${seat.price}, ${seat.status}`}
        aria-pressed={isSelected}
      >
        {seat.id}
      </button>

      {/* Hover tooltip - only for non-reserved seats */}
      {!isReserved && (
        <div
          className="
            absolute bottom-full left-1/2 -translate-x-1/2 mb-2
            bg-navy text-white text-xs rounded px-2 py-1.5
            whitespace-nowrap pointer-events-none z-50
            opacity-0 group-hover:opacity-100 transition-opacity duration-150
            shadow-lg
          "
        >
          <p className="font-bold">{seat.id}</p>
          <p className="capitalize text-gray-300">{seat.type}</p>
          <p className="text-ctaYellow font-semibold">${seat.price}</p>
        </div>
      )}
    </div>
  );
}
