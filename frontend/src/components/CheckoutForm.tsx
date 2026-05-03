import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { useCreateReservation } from "@/hooks/useReservations";
import { FLIGHT_ID } from "@/utils/seatUtils";
import { PassengerForm } from "./PassengerForm";

const PassengerSchema = z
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
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: "Adult must be at least 18 years old",
        path: ["dob"],
      });
    } else if (data.type === "infant" && dob <= cutoff2) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: "Infant must be under 2 years old",
        path: ["dob"],
      });
    } else if (data.type === "child" && (dob <= cutoff18 || dob > cutoff2)) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: "Child must be between 2 and 18 years old",
        path: ["dob"],
      });
    }
  });

const CheckoutSchema = z
  .object({
    passengers: z.array(PassengerSchema),
  })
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

export type CheckoutFormValues = z.infer<typeof CheckoutSchema>;

interface Props {
  selectedSeatIds: string[];
}

export function CheckoutForm({ selectedSeatIds }: Props) {
  const { mutate: book, isPending, error } = useCreateReservation();

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<CheckoutFormValues>({
    resolver: zodResolver(CheckoutSchema),
    defaultValues: {
      passengers: selectedSeatIds.map(() => ({
        name: "",
        dob: "",
        phone: "",
        type: "adult" as const,
      })),
    },
  });

  const formError = (errors as { _form?: { message?: string } })._form?.message;

  const onSubmit = (values: CheckoutFormValues) => {
    book({
      flight_id: FLIGHT_ID,
      seat_ids: selectedSeatIds,
      passengers: values.passengers,
    });
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
      {selectedSeatIds.map((seatId, i) => (
        <PassengerForm
          key={seatId}
          index={i}
          seatId={seatId}
          register={register}
          errors={errors}
        />
      ))}

      {/* Form-level validation error (infant ratio) */}
      {formError && (
        <div className="bg-red-50 border border-red-200 rounded px-4 py-3 text-sm text-red-700">
          {formError}
        </div>
      )}

      {/* API error */}
      {error && (
        <div className="bg-red-50 border border-red-200 rounded px-4 py-3 text-sm text-red-700">
          {error.message}
        </div>
      )}

      <button
        type="submit"
        disabled={isPending}
        className="w-full py-3 bg-ctaYellow text-navy font-bold rounded text-sm hover:bg-yellow-400 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
      >
        {isPending ? "Booking…" : "Confirm Booking"}
      </button>
    </form>
  );
}
