import { useMemo } from "react";
import type { Seat } from "@/types";
import { LEFT_COLS, RIGHT_COLS, ROWS } from "@/utils/seatUtils";
import { SeatCell } from "./SeatCell";

interface Props {
  seats: Seat[];
  selectedIds: string[];
  onToggle: (id: string) => void;
}

export function SeatMap({ seats, selectedIds, onToggle }: Props) {
  const seatMap = useMemo(
    () => Object.fromEntries(seats.map((s) => [s.id, s])),
    [seats]
  );

  return (
    <div className="flex flex-col items-center select-none">
      {/* Nose cap */}
      <div className="w-[300px] h-14 bg-gray-200 rounded-t-full border border-gray-300 border-b-0" />

      {/* Main cabin */}
      <div className="w-[300px] bg-gray-200 border-x border-gray-300 px-3 pt-2 pb-4">
        {/* Column header */}
        <div className="flex items-center mb-2 pl-7">
          <div className="flex gap-1">
            {LEFT_COLS.map((col) => (
              <span key={col} className="w-8 text-center text-[11px] font-medium text-gray-500">
                {col}
              </span>
            ))}
          </div>
          <div className="w-6" />
          <div className="flex gap-1">
            {RIGHT_COLS.map((col) => (
              <span key={col} className="w-8 text-center text-[11px] font-medium text-gray-500">
                {col}
              </span>
            ))}
          </div>
        </div>

        {/* Seat rows */}
        {ROWS.map((row) => (
          <div key={row} className="flex items-center gap-1 mb-1">
            {/* Row number */}
            <span className="w-6 text-right text-[10px] text-gray-400 shrink-0">
              {row}
            </span>

            {/* Left block: A B C */}
            <div className="flex gap-1">
              {LEFT_COLS.map((col) => {
                const seat = seatMap[`${row}${col}`];
                return seat ? (
                  <SeatCell
                    key={seat.id}
                    seat={seat}
                    isSelected={selectedIds.includes(seat.id)}
                    onToggle={onToggle}
                  />
                ) : null;
              })}
            </div>

            {/* Aisle */}
            <div className="w-6 shrink-0" />

            {/* Right block: D E F */}
            <div className="flex gap-1">
              {RIGHT_COLS.map((col) => {
                const seat = seatMap[`${row}${col}`];
                return seat ? (
                  <SeatCell
                    key={seat.id}
                    seat={seat}
                    isSelected={selectedIds.includes(seat.id)}
                    onToggle={onToggle}
                  />
                ) : null;
              })}
            </div>

            {/* Mirror spacer */}
            <div className="w-6 shrink-0" />
          </div>
        ))}
      </div>

      {/* Tail cap */}
      <div className="w-[200px] h-10 bg-gray-200 rounded-b-full border border-gray-300 border-t-0" />
    </div>
  );
}
