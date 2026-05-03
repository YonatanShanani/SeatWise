import { createPortal } from "react-dom";
import type { Reservation } from "@/types";
import { colToType, seatPrice } from "@/utils/seatUtils";

interface Props {
  reservation: Reservation;
  onClose: () => void;
}

export function BookingDetailModal({ reservation, onClose }: Props) {
  const rows = reservation.seats.map((seatId, i) => ({
    seatId,
    type: colToType(seatId.slice(-1)),
    price: seatPrice(seatId),
    passenger: reservation.passengers[i],
  }));

  return createPortal(
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/50"
      onClick={onClose}
    >
      <div
        className="bg-white rounded-lg shadow-xl w-full max-w-2xl mx-4 max-h-[90vh] overflow-y-auto"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-gray-200">
          <h2 className="text-lg font-bold text-gray-900">Booking Details</h2>
          <button
            type="button"
            onClick={onClose}
            className="text-gray-400 hover:text-gray-600 text-2xl leading-none"
            aria-label="Close"
          >
            &times;
          </button>
        </div>

        <div className="px-6 py-5 space-y-5">
          {/* Summary grid */}
          <dl className="grid grid-cols-2 gap-4 text-sm">
            <div className="col-span-2">
              <dt className="text-xs font-medium text-gray-400 uppercase tracking-wide">
                Booking ID
              </dt>
              <dd className="font-mono text-gray-800 mt-0.5 break-all text-xs">
                {reservation.id}
              </dd>
            </div>
            <div>
              <dt className="text-xs font-medium text-gray-400 uppercase tracking-wide">
                Flight
              </dt>
              <dd className="font-semibold text-gray-800 mt-0.5">{reservation.flight_id}</dd>
            </div>
            <div>
              <dt className="text-xs font-medium text-gray-400 uppercase tracking-wide">
                Booking Date
              </dt>
              <dd className="text-gray-800 mt-0.5">
                {new Date(reservation.booking_date).toLocaleString()}
              </dd>
            </div>
            <div>
              <dt className="text-xs font-medium text-gray-400 uppercase tracking-wide">
                Total Price
              </dt>
              <dd className="font-semibold text-gray-800 mt-0.5">
                USD {reservation.total_price.toFixed(2)}
              </dd>
            </div>
            <div>
              <dt className="text-xs font-medium text-gray-400 uppercase tracking-wide">
                Status
              </dt>
              <dd className="mt-0.5">
                <span
                  className={`px-2 py-0.5 rounded-full text-[11px] font-semibold ${
                    reservation.status === "active"
                      ? "bg-green-100 text-green-700"
                      : "bg-gray-100 text-gray-500"
                  }`}
                >
                  {reservation.status}
                </span>
              </dd>
            </div>
          </dl>

          {/* Seat breakdown */}
          <div>
            <h3 className="text-sm font-semibold text-gray-700 mb-3">Seat Breakdown</h3>
            <div className="space-y-2">
              {rows.map(({ seatId, type, price, passenger }) => (
                <div
                  key={seatId}
                  className="bg-gray-50 rounded-lg px-4 py-3 text-sm border border-gray-100"
                >
                  <div className="flex items-center justify-between mb-2">
                    <span className="font-bold text-navy text-base">{seatId}</span>
                    <span className="text-gray-500 capitalize text-xs">
                      {type} - USD {price}
                    </span>
                  </div>
                  {passenger && (
                    <div className="grid grid-cols-2 gap-x-6 gap-y-1 text-xs text-gray-700">
                      <span>
                        <span className="text-gray-400">Name: </span>
                        {passenger.name}
                      </span>
                      <span>
                        <span className="text-gray-400">Type: </span>
                        <span className="capitalize">{passenger.type}</span>
                      </span>
                      <span>
                        <span className="text-gray-400">DOB: </span>
                        {passenger.dob}
                      </span>
                      <span>
                        <span className="text-gray-400">Phone: </span>
                        {passenger.phone}
                      </span>
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>,
    document.body
  );
}
