import { queryOptions } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { bundledPhotos } from "../../content/business";
import { deliveryLocationUrl } from "../../content/delivery";
import { MENU_PHOTOS, menuPhotoUrl } from "./menu-photo";
import { all, must, shrink } from "./staff-data";

// Like the bookings, everything here runs as the signed-in person. The database decides what they
// may see, and every change to an order goes through a function that checks who is asking.

/* ---------- Orders ---------- */
const orderFields =
  `id, order_number, fulfilment, customer_name, customer_phone, area, address, latitude,
  longitude, distance_km, instructions, food_total, delivery_fee, total, status, paid_at, rider_id, created_at,
  order_items(id, name, unit_price, quantity), order_payments(mpesa_code, status, created_at)` as const;

export const staffOrdersQuery = queryOptions({
  queryKey: ["staff", "orders"],
  refetchInterval: 20_000,
  queryFn: async () => {
    const [open, finished] = await Promise.all([
      all((from) =>
        supabase
          .from("orders")
          .select(orderFields)
          .in("status", ["new", "paid", "assigned"])
          .order("created_at")
          .order("id")
          .range(from, from + 199),
      ),
      supabase
        .from("orders")
        .select(orderFields)
        .in("status", ["done", "cancelled"])
        .order("closed_at", { ascending: false })
        .limit(20),
    ]);
    return { open, finished: must(finished) };
  },
});
export type StaffOrder = Awaited<
  ReturnType<NonNullable<typeof staffOrdersQuery.queryFn>>
>["open"][number];

export const orderSteps = {
  fee: async (id: string, fee: number) =>
    must(await supabase.rpc("set_order_fee", { p_order_id: id, p_fee: fee })),
  confirm: async (id: string) => must(await supabase.rpc("confirm_payment", { p_order_id: id })),
  reject: async (id: string) => must(await supabase.rpc("reject_payment", { p_order_id: id })),
  assign: async (id: string, rider: string) =>
    must(await supabase.rpc("assign_order", { p_order_id: id, p_rider_id: rider })),
  finish: async (id: string) => must(await supabase.rpc("finish_order", { p_order_id: id })),
  cancel: async (id: string) => must(await supabase.rpc("cancel_order", { p_order_id: id })),
};

type Place = {
  latitude: number | null;
  longitude: number | null;
  area: string | null;
  address: string | null;
};
/** Links to the customer's shared pin, or to their typed address when they shared none. */
export function placeLinks(o: Place) {
  const pin =
    o.latitude !== null && o.longitude !== null
      ? { latitude: o.latitude, longitude: o.longitude }
      : null;
  const typed = [o.address, o.area, "Kenya"].filter(Boolean).join(", ");
  const target = encodeURIComponent(pin ? `${pin.latitude},${pin.longitude}` : typed);
  return {
    map: pin
      ? deliveryLocationUrl(pin)
      : `https://www.google.com/maps/search/?api=1&query=${target}`,
    directions: `https://www.google.com/maps/dir/?api=1&destination=${target}`,
    exact: pin !== null,
  };
}

/* ---------- Riders ---------- */
export const ridersQuery = queryOptions({
  queryKey: ["staff", "riders"],
  queryFn: () =>
    all((from) =>
      supabase
        .from("riders")
        .select("id, name, email, phone, is_active, user_id")
        .order("name")
        .order("id")
        .range(from, from + 199),
    ),
});
export type Rider = Awaited<ReturnType<NonNullable<typeof ridersQuery.queryFn>>>[number];
export async function saveRider(
  id: string | null,
  rider: { name: string; email: string; phone: string | null; is_active: boolean },
) {
  must(
    id
      ? await supabase.from("riders").update(rider).eq("id", id).select("id").single()
      : await supabase.from("riders").insert(rider).select("id").single(),
  );
}

/* ---------- Till number and delivery rates ---------- */
export const settingsQuery = queryOptions({
  queryKey: ["staff", "settings"],
  queryFn: async () =>
    must(
      await supabase
        .from("order_settings")
        .select("till_number, delivery_base_fee, delivery_per_km")
        .single(),
    ),
});
export async function saveSettings(
  settings:
    | { till_number: string | null }
    | { delivery_base_fee: number | null; delivery_per_km: number | null },
) {
  must(await supabase.from("order_settings").update(settings).eq("id", true).select("id").single());
}

/* ---------- Menu ---------- */
export const staffMenuQuery = queryOptions({
  queryKey: ["staff", "menu"],
  queryFn: async () => {
    const rows = await all((from) =>
      supabase
        .from("menu_items")
        .select(
          "id, name, description, category, price, photo_path, bundled_photo, dietary, spice, is_available",
        )
        .order("sort_order")
        .order("created_at")
        .order("id")
        .range(from, from + 199),
    );
    return rows.map((d) => {
      const image = bundledPhotos.find((name) => name === d.bundled_photo);
      return {
        ...d,
        photo: d.photo_path ? { photoUrl: menuPhotoUrl(d.photo_path) } : image ? { image } : null,
      };
    });
  },
});
export type StaffDish = Awaited<ReturnType<NonNullable<typeof staffMenuQuery.queryFn>>>[number];
export async function saveDish(input: {
  dish: StaffDish | null;
  fields: {
    name: string;
    description: string;
    category: string;
    price: number;
    dietary: string;
    spice: string;
    is_available: boolean;
  };
  photo: File | "keep" | "remove";
}) {
  const { dish, fields, photo } = input;
  const oldPhoto = dish?.photo_path ?? null;
  let photo_path = photo === "keep" ? oldPhoto : null;
  if (photo instanceof File) {
    photo_path = `${crypto.randomUUID()}.jpg`;
    must(
      await supabase.storage
        .from(MENU_PHOTOS)
        .upload(photo_path, await shrink(photo), { contentType: "image/jpeg" }),
    );
  }
  must(
    dish
      ? await supabase
          .from("menu_items")
          .update({
            ...fields,
            photo_path,
            bundled_photo: photo === "keep" ? dish.bundled_photo : null,
          })
          .eq("id", dish.id)
          .select("id")
          .single()
      : await supabase
          .from("menu_items")
          .insert({ ...fields, photo_path })
          .select("id")
          .single(),
  );
  if (oldPhoto && oldPhoto !== photo_path) {
    await supabase.storage.from(MENU_PHOTOS).remove([oldPhoto]);
  }
}
export async function setDishAvailable(id: string, is_available: boolean) {
  must(
    await supabase.from("menu_items").update({ is_available }).eq("id", id).select("id").single(),
  );
}
export async function removeDish(dish: StaffDish) {
  must(await supabase.from("menu_items").delete().eq("id", dish.id).select("id").single());
  if (dish.photo_path) await supabase.storage.from(MENU_PHOTOS).remove([dish.photo_path]);
}

/* ---------- Lucky Friday ---------- */
export const luckyQuery = queryOptions({
  queryKey: ["staff", "lucky"],
  queryFn: async () => {
    const [plans, winners] = await Promise.all([
      supabase.rpc("next_lucky_fridays"),
      all((from) =>
        supabase
          .from("lucky_winners")
          .select("id, draw_date, table_name, guest_name")
          .order("draw_date", { ascending: false })
          .range(from, from + 199),
      ),
    ]);
    return { plans: must(plans), winners };
  },
});
export async function planLuckyFriday(starts_on: string, repeats: "once" | "monthly") {
  must(await supabase.from("lucky_fridays").insert({ starts_on, repeats }).select("id").single());
}
export async function removeLuckyFriday(id: string) {
  must(await supabase.from("lucky_fridays").delete().eq("id", id).select("id"));
}
export async function drawLuckyTable(tableIds: string[]) {
  return must(await supabase.rpc("draw_lucky_table", { p_table_ids: tableIds }));
}

/* ---------- The rider's own page ---------- */
export const riderQuery = (userId: string) =>
  queryOptions({
    queryKey: ["rider", userId],
    refetchInterval: 20_000,
    queryFn: async () => {
      const riders = must(
        await supabase
          .from("riders")
          .select("id, name")
          .eq("user_id", userId)
          .eq("is_active", true),
      );
      const rider = riders[0];
      if (!rider) return null;
      const deliveries = await all((from) =>
        supabase
          .from("orders")
          .select(
            `id, order_number, customer_name, customer_phone, area, address, latitude, longitude,
             distance_km, instructions, order_items(id, name, quantity)`,
          )
          .eq("status", "assigned")
          .eq("rider_id", rider.id)
          .order("created_at")
          .order("id")
          .range(from, from + 199),
      );
      return { name: rider.name, deliveries };
    },
  });
