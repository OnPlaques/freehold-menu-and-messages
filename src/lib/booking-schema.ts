import { z } from "zod";
import { internationalPhone, validKenyanPhone } from "../../content/rules";
import { MAX_GUESTS } from "./booking-time";

const guestDetails = {
  startsAt: z.iso.datetime(),
  guests: z.number().int().min(1).max(MAX_GUESTS),
  name: z.string().trim().min(1).max(80),
  phone: z
    .string()
    .max(20)
    .refine(validKenyanPhone)
    .transform((phone) => `+${internationalPhone(phone)}`),
  // Hidden from people; only automated senders fill it in.
  website: z.string().max(200),
};
export const tablesInput = z.object({
  startsAt: guestDetails.startsAt,
  guests: guestDetails.guests,
});
export const bookingInput = z.object({
  ...guestDetails,
  submissionKey: z.uuid(),
  tableId: z.uuid(),
  occasion: z.string().trim().max(80),
  expectedUntil: z.iso.datetime({ offset: true }).nullable(),
});
export const requestInput = z.object(guestDetails);
export type BookingInput = z.input<typeof bookingInput>;
export type RequestInput = z.input<typeof requestInput>;

const refusals = ["past", "closed", "too_far"] as const;
export type Refusal = (typeof refusals)[number];
export const bookingResult = z.discriminatedUnion("status", [
  z.object({
    status: z.literal("booked"),
    id: z.string(),
    table_name: z.string(),
    location: z.string(),
    starts_at: z.string(),
    until_at: z.string().nullable(),
  }),
  z.object({ status: z.enum(["taken", "changed", ...refusals]) }),
]);
export type BookedTable = Extract<z.infer<typeof bookingResult>, { status: "booked" }>;
export const requestResult = z.object({
  status: z.enum(["waiting", "free", ...refusals]),
  id: z.string().optional(),
});
