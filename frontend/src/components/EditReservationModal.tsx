import { useMemo, useState } from "react";
import { createPortal } from "react-dom";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useUpdateReservation } from "@/hooks/useReservations";
import { useSeats } from "@/hooks/useSeats";
import { SeatMap } from "./SeatMap/SeatMap";
import type { Reservation } from "@/types";
import { colToType, MAX_SEATS, seatPrice } from "@/utils/seatUtils";

// ── Validation schema ────────────────────────────────────────────────────────

const PassengerFormSchema = z
  .object({
    name: z.string().min(2, "Name must be at least 2 characters"),
    dob: z
      .string()
      .regex(/^\d{4}-\d{2}-\d{2}$/, "Date must be YYYY-MM-DD")
      .refine((v) => !isNaN(Date.parse(v)), "Invalid date"),
    phone: z
      .string()
      .min(7, "Phone must be at least 7 characters")
      .regex(/^[0-9\s+\-()\/.]+$/, "Phone must contain digits only"),
    type: z.enum(["adult", "child", "infant"]),
  })
  .superRefine((data, ctx) => {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(data.dob)) return;
    const dob = new Date(data.dob);
    if (isNaN(dob.getTime())) return;

    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const cutoff18 = new Date(today);
    cutoff18.setFullYear(cutoff18.getFullYear() - 18);
    const cutoff2 = new Date(today);
    cutoff2.setFullYear(cutoff2.getFullYear() - 2);

    if (data.type === "adult" && dob > cutoff18) {
      ctx.addIssue({ code: z.ZodIssueCode.custom, message: "Adult must be at least 18 years old", path: ["dob"] });
    } else if (data.type === "infant" && dob <= cutoff2) {
      ctx.addIssue({ code: z.ZodIssueCode.custom, message: "Infant must be under 2 years old", path: ["dob"] });
    } else if (data.type === "child" && (dob <= cutoff18 || dob > cutoff2)) {
      ctx.addIssue({ code: z.ZodIssueCode.custom, message: "Child must be between 2 and 18 years old", path: ["dob"] });
    }
  });

const EditSchema = z
  .object({ passengers: z.array(PassengerFormSchema) })
  .superRefine((data, ctx) => {
    const adults = data.passengers.filter((p) => p.type === "adult").length;
    const infants = data.passengers.filter((p) => p.type === "infant").length;
    if (infants > adults) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: `Too many infants (${infants}) for ${adults} adult(s). Max 1 infant per adult.`,
        path: ["_form"],
      });
    }
  });

type EditFormValues = z.infer<typeof EditSchema>;

// ── Shared style constants ───────────────────────────────────────────────────

const inputClass =
  "border border-gray-300 rounded px-3 py-2 text-sm w-full focus:outline-none focus:ring-2 focus:ring-navy";
const labelClass = "block text-xs font-medium text-gray-600 mb-1";
const errorClass = "text-red-500 text-xs mt-1";

// ── Component ────────────────────────────────────────────────────────────────

interface Props {
  reservation: Reservation;
  onClose: () => void;
}

export function EditReservationModal({ reservation, onClose }: Props) {
  const [step, setStep] = useState<"seats" | "passengers">("seats");
  const [selectedIds, setSelectedIds] = useState<string[]>(reservation.seats);

  const { data: allSeats = [], isLoading } = useSeats();
  const { mutate: update, isPending, error } = useUpdateReservation();

  // Treat this reservation's own seats as available so the user can re-select them
  const seatsForMap = useMemo(() => {
    const owned = new Set(reservation.seats);
    return allSeats.map((s) =>
      owned.has(s.id) && s.status === "reserved" ? { ...s, status: "available" as const } : s
    );
  }, [allSeats, reservation.seats]);

  // Map seatId → original passenger data for pre-filling retained seats
  const originalPassengerMap = useMemo(() => {
    const map: Record<string, { name: string; dob: string; phone: string; type: "adult" | "child" | "infant" }> = {};
    reservation.seats.forEach((seatId, i) => {
      const p = reservation.passengers[i];
      if (p) map[seatId] = { name: p.name, dob: p.dob, phone: p.phone, type: p.type as "adult" | "child" | "infant" };
    });
    return map;
  }, [reservation]);

  const handleToggle = (id: string) => {
    setSelectedIds((prev) =>
      prev.includes(id)
        ? prev.filter((s) => s !== id)
        : prev.length < MAX_SEATS
        ? [...prev, id]
        : prev
    );
  };

  const { register, handleSubmit, formState: { errors }, reset } = useForm<EditFormValues>({
    resolver: zodResolver(EditSchema),
    defaultValues: { passengers: [] },
  });

  const handleNextStep = () => {
    if (selectedIds.length === 0) return;
    reset({
      passengers: selectedIds.map((seatId) =>
        originalPassengerMap[seatId] ?? { name: "", dob: "", phone: "", type: "adult" as const }
      ),
    });
    setStep("passengers");
  };

  const formError = (errors as { _form?: { message?: string } })._form?.message;

  const onSubmit = (values: EditFormValues) => {
    update(
      { id: reservation.id, seat_ids: selectedIds, passengers: values.passengers },
      { onSuccess: onClose }
    );
  };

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
          <div>
            <h2 className="text-lg font-bold text-gray-900">
              {step === "seats" ? "Change Seats" : "Edit Passengers"}
            </h2>
            <p className="text-xs text-gray-400 mt-0.5">
              Booking {reservation.id.slice(0, 8)}... - Flight {reservation.flight_id}
              {step === "seats" && (
                <span className="ml-2">
                  - {selectedIds.length}/{MAX_SEATS} seats selected
                </span>
              )}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="text-gray-400 hover:text-gray-600 text-2xl leading-none"
            aria-label="Close"
          >
            &times;
          </button>
        </div>

        {/* Step 1: Seat selection */}
        {step === "seats" && (
          <div className="px-6 py-5">
            {isLoading ? (
              <div className="text-center py-10 text-gray-400 text-sm">Loading seat map...</div>
            ) : (
              <div className="flex justify-center overflow-x-auto">
                <SeatMap
                  seats={seatsForMap}
                  selectedIds={selectedIds}
                  onToggle={handleToggle}
                />
              </div>
            )}

            <div className="flex justify-between items-center mt-6 pt-4 border-t border-gray-200">
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2 border border-gray-300 rounded text-sm font-semibold text-gray-700 hover:bg-gray-50 transition-colors"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={selectedIds.length === 0}
                onClick={handleNextStep}
                className="px-6 py-2 bg-ctaYellow text-navy font-bold rounded text-sm hover:bg-yellow-400 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
              >
                Next: Passenger Details
              </button>
            </div>
          </div>
        )}

        {/* Step 2: Passenger details */}
        {step === "passengers" && (
          <form onSubmit={handleSubmit(onSubmit)}>
            <div className="px-6 py-5 space-y-4">
              {selectedIds.map((seatId, i) => {
                const passengerErrors = errors.passengers?.[i];
                const type = colToType(seatId.slice(-1));
                const price = seatPrice(seatId);

                return (
                  <div
                    key={seatId}
                    className="bg-gray-50 rounded-lg p-4 border border-gray-100"
                  >
                    <div className="flex items-center gap-2 mb-3">
                      <span className="px-2 py-0.5 bg-navy text-white text-xs font-bold rounded">
                        {seatId}
                      </span>
                      <span className="text-xs text-gray-500 capitalize">
                        {type} - USD {price}
                      </span>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <div className="sm:col-span-2">
                        <label className={labelClass}>Full name *</label>
                        <input
                          type="text"
                          className={inputClass}
                          placeholder="e.g. Jane Smith"
                          {...register(`passengers.${i}.name`)}
                        />
                        {passengerErrors?.name && (
                          <p className={errorClass}>{passengerErrors.name.message}</p>
                        )}
                      </div>

                      <div>
                        <label className={labelClass}>Date of birth *</label>
                        <input
                          type="date"
                          className={inputClass}
                          {...register(`passengers.${i}.dob`)}
                        />
                        {passengerErrors?.dob && (
                          <p className={errorClass}>{passengerErrors.dob.message}</p>
                        )}
                      </div>

                      <div>
                        <label className={labelClass}>Phone number *</label>
                        <input
                          type="tel"
                          className={inputClass}
                          placeholder="e.g. +1 555 0100"
                          {...register(`passengers.${i}.phone`)}
                        />
                        {passengerErrors?.phone && (
                          <p className={errorClass}>{passengerErrors.phone.message}</p>
                        )}
                      </div>

                      <div>
                        <label className={labelClass}>Passenger type *</label>
                        <select
                          className={inputClass}
                          {...register(`passengers.${i}.type`)}
                        >
                          <option value="adult">Adult</option>
                          <option value="child">Child</option>
                          <option value="infant">Infant</option>
                        </select>
                        {passengerErrors?.type && (
                          <p className={errorClass}>{passengerErrors.type.message}</p>
                        )}
                      </div>
                    </div>
                  </div>
                );
              })}

              {formError && (
                <div className="bg-red-50 border border-red-200 rounded px-4 py-3 text-sm text-red-700">
                  {formError}
                </div>
              )}

              {error && (
                <div className="bg-red-50 border border-red-200 rounded px-4 py-3 text-sm text-red-700">
                  {error.message}
                </div>
              )}
            </div>

            <div className="px-6 py-4 border-t border-gray-200 flex justify-between gap-3">
              <button
                type="button"
                onClick={() => setStep("seats")}
                className="px-4 py-2 border border-gray-300 rounded text-sm font-semibold text-gray-700 hover:bg-gray-50 transition-colors"
              >
                Back to Seats
              </button>
              <div className="flex gap-3">
                <button
                  type="button"
                  onClick={onClose}
                  className="px-4 py-2 border border-gray-300 rounded text-sm font-semibold text-gray-700 hover:bg-gray-50 transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isPending}
                  className="px-6 py-2 bg-ctaYellow text-navy font-bold rounded text-sm hover:bg-yellow-400 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                >
                  {isPending ? "Saving..." : "Save Changes"}
                </button>
              </div>
            </div>
          </form>
        )}
      </div>
    </div>,
    document.body
  );
}
