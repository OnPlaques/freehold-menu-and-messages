import { z } from "zod";
import { internationalPhone, MAX_PER_DISH, validKenyanPhone } from "../../content/rules";
import { deliveryDetailsError } from "../../content/delivery";

/** M-Pesa codes are 10 letters and numbers. People paste them with spaces or in small letters. */
export function cleanMpesaCode(value: string) {
  return value.replace(/\s/g, "").toUpperCase();
}
export function validMpesaCode(value: string) {
  return /^[A-Z0-9]{10}$/.test(cleanMpesaCode(value));
}

export const orderInput = z
  .object({
    submissionKey: z.uuid(),
    items: z
      .array(
        z.object({
          id: z.string().min(1).max(80),
          quantity: z.number().int().min(1).max(MAX_PER_DISH),
        }),
      )
      .min(1)
      .max(100),
    // Only used to notice that a price changed while the customer was choosing.
    expectedFood: z.number().int(),
    fulfilment: z.enum(["takeaway", "delivery"]),
    name: z.string().trim().min(1).max(80),
    phone: z
      .string()
      .max(20)
      .refine(validKenyanPhone)
      .transform((phone) => `+${internationalPhone(phone)}`),
    area: z.string().trim().max(80),
    address: z.string().trim().max(200),
    location: z
      .object({
        latitude: z.number().min(-90).max(90),
        longitude: z.number().min(-180).max(180),
      })
      .nullable(),
    instructions: z.string().trim().max(500),
    // Hidden from people; only automated senders fill it in.
    website: z.string().max(200),
  })
  .refine((o) => o.fulfilment === "takeaway" || !deliveryDetailsError(o));
export type OrderInput = z.input<typeof orderInput>;

export const orderResult = z.discriminatedUnion("status", [
  z.object({
    status: z.literal("placed"),
    access_key: z.string(),
    order_number: z.number(),
    total: z.number().nullable(),
    is_new: z.boolean(),
  }),
  z.object({ status: z.literal("unavailable"), items: z.array(z.string()) }),
  z.object({ status: z.enum(["changed", "too_far"]) }),
]);

export const paymentInput = z.object({
  key: z.uuid(),
  code: z.string().max(40).refine(validMpesaCode).transform(cleanMpesaCode),
});
export const paymentResult = z.enum(["submitted", "used", "closed"]);
