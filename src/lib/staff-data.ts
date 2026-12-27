import { queryOptions } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { eatParts } from "./booking-time";

// The staff page talks to the database as the signed-in person: its row rules let only staff in.
const PHOTOS = "table-photos";

export const SAVE_FAILED = "That did not save. Please check your connection and try again.";
export function must<T>({ data, error }: { data: T | null; error: { message: string } | null }): T {
  if (error) throw new Error(error.message);
  return data as T;
}

/** Pages a list until empty, because the Data API can return fewer rows than the page size. */
export async function all<T>(
  getPage: (from: number) => PromiseLike<{ data: T[] | null; error: { message: string } | null }>,
) {
  const rows: T[] = [];
  for (;;) {
    const page = must(await getPage(rows.length));
    if (!page.length) return rows;
    rows.push(...page);
  }
}

export const staffQuery = queryOptions({
  queryKey: ["staff"],
  refetchInterval: 20_000,
  queryFn: async () => {
    const today = eatParts(Date.now()).date;
    // Upcoming visits have a finite horizon; keep old held tables too.
    const roles = must(await supabase.from("user_roles").select("role").eq("role", "admin"));
    if (roles.length === 0) return null;
    const [tables, bookings, requests, matches, settings] = await Promise.all([
      all((from) =>
        supabase
          .from("dining_tables")
          .select("id, name, location, seats, photo_path, is_active")
          .order("seats")
          .order("name")
          .order("id")
          .range(from, from + 199),
      ),
      all((from) =>
        supabase
          .from("table_bookings")
          .select(
            "id, table_id, guest_name, guest_phone, guests, occasion, starts_at, until_at, visit_date",
          )
          .eq("status", "booked")
          .order("starts_at")
          .order("id")
          .range(from, from + 199),
      ),
      all((from) =>
        supabase
          .from("table_requests")
          .select("id, guest_name, guest_phone, guests, starts_at, visit_date, status")
          .in("status", ["waiting", "messaged"])
          .gte("visit_date", today)
          .order("created_at")
          .order("id")
          .range(from, from + 199),
      ),
      all((from) => supabase.rpc("waiting_matches").range(from, from + 199)),
      supabase.from("booking_settings").select("turn_minutes").single(),
    ]);
    const tableRows = tables;
    const paths = tableRows.flatMap((t) => (t.photo_path ? [t.photo_path] : []));
    const signed = paths.length
      ? await supabase.storage.from(PHOTOS).createSignedUrls(paths, 3600)
      : { data: [] };
    const photos = new Map((signed.data ?? []).map((p) => [p.path, p.signedUrl]));
    return {
      tables: tableRows.map((t) => ({
        ...t,
        photoUrl: (t.photo_path && photos.get(t.photo_path)) || null,
      })),
      bookings,
      requests,
      matches,
      turnMinutes: must(settings).turn_minutes,
    };
  },
});
export type StaffData = NonNullable<Awaited<ReturnType<NonNullable<typeof staffQuery.queryFn>>>>;
export type StaffTable = StaffData["tables"][number];
export type StaffBooking = StaffData["bookings"][number];
export type StaffRequest = StaffData["requests"][number];

export async function closeBooking(id: string, status: "freed" | "cancelled") {
  const rows = must(
    await supabase
      .from("table_bookings")
      .update({ status, closed_at: new Date().toISOString() })
      .eq("id", id)
      .eq("status", "booked")
      .select("id"),
  );
  if (rows.length === 0) throw new Error("already closed");
}
export async function markRequest(id: string, status: "messaged" | "closed") {
  const rows = must(
    await supabase
      .from("table_requests")
      .update(
        status === "messaged" ? { status, messaged_at: new Date().toISOString() } : { status },
      )
      .eq("id", id)
      .in("status", ["waiting", "messaged"])
      .select("id"),
  );
  if (!rows.length) throw new Error("request already closed");
}
export async function saveTurnMinutes(turn_minutes: number) {
  must(
    await supabase.from("booking_settings").update({ turn_minutes }).eq("id", true).select("id"),
  );
}

/** Phone photos are often over 5 MB; send a web-sized copy instead. */
export async function shrink(file: File) {
  const image = await createImageBitmap(file);
  const scale = Math.min(1, 1200 / Math.max(image.width, image.height));
  const canvas = document.createElement("canvas");
  canvas.width = Math.round(image.width * scale);
  canvas.height = Math.round(image.height * scale);
  canvas.getContext("2d")?.drawImage(image, 0, 0, canvas.width, canvas.height);
  image.close();
  return new Promise<Blob>((resolve, reject) =>
    canvas.toBlob((b) => (b ? resolve(b) : reject(new Error("photo"))), "image/jpeg", 0.85),
  );
}
export async function saveTable(input: {
  id: string | null;
  name: string;
  location: string;
  seats: number;
  is_active: boolean;
  oldPhoto: string | null;
  photo: File | "keep" | "remove";
}) {
  const { id, oldPhoto, photo, ...fields } = input;
  let photo_path = photo === "keep" ? oldPhoto : null;
  if (photo instanceof File) {
    photo_path = `${crypto.randomUUID()}.jpg`;
    must(
      await supabase.storage
        .from(PHOTOS)
        .upload(photo_path, await shrink(photo), { contentType: "image/jpeg" }),
    );
  }
  const row = { ...fields, photo_path };
  must(
    id
      ? await supabase.from("dining_tables").update(row).eq("id", id).select("id").single()
      : await supabase.from("dining_tables").insert(row).select("id").single(),
  );
  if (oldPhoto && oldPhoto !== photo_path) await supabase.storage.from(PHOTOS).remove([oldPhoto]);
}
