import { createServerFn } from "@tanstack/react-start";
import { setResponseHeader } from "@tanstack/react-start/server";
import {
  bookingInput,
  bookingResult,
  requestInput,
  requestResult,
  tablesInput,
  type BookingInput,
  type RequestInput,
} from "./booking-schema";
import { clockLabel, dayLabel, eatParts } from "./booking-time";

// These are the only doors visitors have to the booking data. They return tables and times, never
// another guest's details.
export const getBookingHours = createServerFn({ method: "GET" }).handler(async () => {
  setResponseHeader("Cache-Control", "no-store");
  const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
  const { data, error } = await supabaseAdmin
    .from("booking_settings")
    .select("opens_at, last_arrival")
    .single();
  if (error) {
    console.error("booking hours", error);
    throw new Error("Booking is unavailable right now.");
  }
  return {
    opensAt: data.opens_at.slice(0, 5),
    lastArrival: data.last_arrival.slice(0, 5),
    now: Date.now(),
  };
});

export const getTables = createServerFn({ method: "GET" })
  .inputValidator((d: { startsAt: string; guests: number }) => tablesInput.parse(d))
  .handler(async ({ data }) => {
    setResponseHeader("Cache-Control", "no-store");
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const when = { p_starts_at: data.startsAt };
    const [problem, tables] = await Promise.all([
      supabaseAdmin.rpc("booking_problem", when),
      supabaseAdmin.rpc("available_tables", { ...when, p_guests: data.guests }),
    ]);
    const error = problem.error ?? tables.error;
    if (error) {
      console.error("available tables", error);
      throw new Error("Tables could not be loaded.");
    }
    const rows = tables.data ?? [];
    let nextFreeAt: string | null = null;
    if (rows.length > 0 && !rows.some((t) => t.is_free)) {
      const estimate = await supabaseAdmin.rpc("next_free_estimate", {
        ...when,
        p_guests: data.guests,
      });
      if (estimate.error) console.error("next free estimate", estimate.error);
      nextFreeAt = estimate.data ?? null;
    }
    const paths = rows.flatMap((t) => (t.photo_path ? [t.photo_path] : []));
    const photos = new Map<string, string>();
    if (paths.length > 0) {
      const signed = await supabaseAdmin.storage.from("table-photos").createSignedUrls(paths, 3600);
      if (signed.error) console.error("table photos", signed.error);
      for (const p of signed.data ?? []) if (p.path && p.signedUrl) photos.set(p.path, p.signedUrl);
    }
    return {
      problem: problem.data ?? null,
      nextFreeAt,
      tables: rows.map((t) => ({
        id: t.id,
        name: t.name,
        location: t.location,
        seats: t.seats,
        isFree: t.is_free,
        // The generated types miss that this is null when nobody is booked later.
        untilAt: (t.until_at as string | null) ?? null,
        photoUrl: photos.get(t.photo_path) ?? null,
      })),
    };
  });

export const bookTable = createServerFn({ method: "POST" })
  .inputValidator((d: BookingInput) => bookingInput.parse(d))
  .handler(async ({ data }) => {
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { data: raw, error } = await supabaseAdmin.rpc("book_table", {
      p_submission_key: data.submissionKey,
      p_table_id: data.tableId,
      p_starts_at: data.startsAt,
      p_guests: data.guests,
      p_name: data.name,
      p_phone: data.phone,
      p_occasion: data.occasion,
      p_expected_until: data.expectedUntil as string, // null is allowed; the generated type omits it
    });
    if (error) {
      console.error("book table", error);
      throw new Error("The booking could not be saved.");
    }
    const result = bookingResult.parse(raw);
    if (result.status === "booked" && !data.website) {
      const { tellOwner } = await import("./owner-email.server");
      await tellOwner(`booking-${result.id}`, "New table booking", [
        `${result.table_name}${result.location ? ` (${result.location})` : ""}`,
        `${dayLabel(eatParts(result.starts_at).date)}, ${clockLabel(result.starts_at)}`,
        ...(result.until_at ? [`Theirs until ${clockLabel(result.until_at)}`] : []),
        `Guests: ${data.guests}`,
        `Name: ${data.name}`,
        `Phone: ${data.phone}`,
        ...(data.occasion ? [`Occasion: ${data.occasion}`] : []),
      ]);
    }
    return result;
  });

export const requestTable = createServerFn({ method: "POST" })
  .inputValidator((d: RequestInput) => requestInput.parse(d))
  .handler(async ({ data }) => {
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { data: raw, error } = await supabaseAdmin.rpc("request_table", {
      p_starts_at: data.startsAt,
      p_guests: data.guests,
      p_name: data.name,
      p_phone: data.phone,
    });
    if (error) {
      console.error("request table", error);
      throw new Error("The request could not be saved.");
    }
    const result = requestResult.parse(raw);
    if (result.id && !data.website) {
      const { tellOwner } = await import("./owner-email.server");
      await tellOwner(`request-${result.id}`, "New table request", [
        "Every suitable table is booked. This guest is on the waiting list.",
        `${dayLabel(eatParts(data.startsAt).date)}, ${clockLabel(data.startsAt)}`,
        `Guests: ${data.guests}`,
        `Name: ${data.name}`,
        `Phone: ${data.phone}`,
      ]);
    }
    return { status: result.status };
  });
