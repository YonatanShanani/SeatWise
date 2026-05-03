import { useState } from "react";
import { useCancelReservation } from "@/hooks/useReservations";
import type { Reservation } from "@/types";
import { BookingDetailModal } from "./BookingDetailModal";
import { EditReservationModal } from "./EditReservationModal";

interface Props {
  reservations: Reservation[];
}

export function ReservationsTable({ reservations }: Props) {
  const { mutate: cancel, isPending } = useCancelReservation();
  const [viewing, setViewing] = useState<Reservation | null>(null);
  const [editing, setEditing] = useState<Reservation | null>(null);

  if (reservations.length === 0) {
    return (
      <div className="text-center py-16 text-gray-400">
        <p className="text-lg font-medium">No reservations yet</p>
        <p className="text-sm mt-1">Select seats on the seat map to get started.</p>
      </div>
    );
  }

  const handleCancel = (id: string) => {
    if (window.confirm("Cancel this reservation? Seats will be released.")) {
      cancel(id);
    }
  };

  return (
    <>
      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="bg-gray-50 border-b text-left text-gray-600">
              <th className="px-4 py-3 font-semibold">Booking ID</th>
              <th className="px-4 py-3 font-semibold">Date</th>
              <th className="px-4 py-3 font-semibold">Flight</th>
              <th className="px-4 py-3 font-semibold">Seats</th>
              <th className="px-4 py-3 font-semibold">Passengers</th>
              <th className="px-4 py-3 font-semibold">Total</th>
              <th className="px-4 py-3 font-semibold">Status</th>
              <th className="px-4 py-3 font-semibold">Actions</th>
            </tr>
          </thead>
          <tbody>
            {reservations.map((r) => (
              <tr key={r.id} className="border-b hover:bg-gray-50 transition-colors">
                <td className="px-4 py-3 font-mono text-xs text-gray-500">
                  {r.id.slice(0, 8)}...
                </td>
                <td className="px-4 py-3 text-gray-700 whitespace-nowrap">
                  {new Date(r.booking_date).toLocaleDateString()}
                </td>
                <td className="px-4 py-3 text-gray-700 font-medium">{r.flight_id}</td>
                <td className="px-4 py-3">
                  <div className="flex flex-wrap gap-1">
                    {r.seats.map((s) => (
                      <span
                        key={s}
                        className="px-1.5 py-0.5 bg-navy text-white text-[10px] font-bold rounded"
                      >
                        {s}
                      </span>
                    ))}
                  </div>
                </td>
                <td className="px-4 py-3 text-gray-700">{r.passengers.length}</td>
                <td className="px-4 py-3 font-semibold text-gray-800">
                  USD {r.total_price.toFixed(2)}
                </td>
                <td className="px-4 py-3">
                  <span
                    className={`px-2 py-1 rounded-full text-[11px] font-semibold ${
                      r.status === "active"
                        ? "bg-green-100 text-green-700"
                        : "bg-gray-100 text-gray-500"
                    }`}
                  >
                    {r.status}
                  </span>
                </td>
                <td className="px-4 py-3">
                  <div className="flex items-center gap-3">
                    <button
                      type="button"
                      onClick={() => setViewing(r)}
                      className="text-navy hover:text-blue-700 text-xs font-semibold transition-colors"
                    >
                      View
                    </button>
                    {r.status === "active" && (
                      <>
                        <button
                          type="button"
                          onClick={() => setEditing(r)}
                          className="text-gray-600 hover:text-gray-900 text-xs font-semibold transition-colors"
                        >
                          Edit
                        </button>
                        <button
                          type="button"
                          disabled={isPending}
                          onClick={() => handleCancel(r.id)}
                          className="text-red-500 hover:text-red-700 text-xs font-semibold disabled:opacity-50 transition-colors"
                        >
                          Cancel
                        </button>
                      </>
                    )}
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {viewing && (
        <BookingDetailModal reservation={viewing} onClose={() => setViewing(null)} />
      )}
      {editing && (
        <EditReservationModal reservation={editing} onClose={() => setEditing(null)} />
      )}
    </>
  );
}
