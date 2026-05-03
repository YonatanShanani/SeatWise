import type { FieldErrors, UseFormRegister } from "react-hook-form";
import type { CheckoutFormValues } from "./CheckoutForm";

interface Props {
  index: number;
  seatId: string;
  register: UseFormRegister<CheckoutFormValues>;
  errors: FieldErrors<CheckoutFormValues>;
}

const inputClass =
  "border border-gray-300 rounded px-3 py-2 text-sm w-full focus:outline-none focus:ring-2 focus:ring-navy";
const labelClass = "block text-xs font-medium text-gray-600 mb-1";
const errorClass = "text-red-500 text-xs mt-1";

export function PassengerForm({ index, seatId, register, errors }: Props) {
  const passengerErrors = errors.passengers?.[index];

  return (
    <div className="bg-white rounded-lg p-5 border border-gray-200 shadow-sm">
      <h3 className="text-sm font-semibold text-navy mb-4">
        Passenger {index + 1} - Seat{" "}
        <span className="font-bold text-gray-800">{seatId}</span>
      </h3>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        {/* Name */}
        <div className="sm:col-span-2">
          <label className={labelClass}>Full name *</label>
          <input
            type="text"
            className={inputClass}
            placeholder="e.g. Jane Smith"
            {...register(`passengers.${index}.name`)}
          />
          {passengerErrors?.name && (
            <p className={errorClass}>{passengerErrors.name.message}</p>
          )}
        </div>

        {/* Date of birth */}
        <div>
          <label className={labelClass}>Date of birth *</label>
          <input
            type="date"
            className={inputClass}
            {...register(`passengers.${index}.dob`)}
          />
          {passengerErrors?.dob && (
            <p className={errorClass}>{passengerErrors.dob.message}</p>
          )}
        </div>

        {/* Phone */}
        <div>
          <label className={labelClass}>Phone number *</label>
          <input
            type="tel"
            className={inputClass}
            placeholder="e.g. +1 555 0100"
            {...register(`passengers.${index}.phone`)}
          />
          {passengerErrors?.phone && (
            <p className={errorClass}>{passengerErrors.phone.message}</p>
          )}
        </div>

        {/* Passenger type */}
        <div>
          <label className={labelClass}>Passenger type *</label>
          <select
            className={inputClass}
            {...register(`passengers.${index}.type`)}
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
}
