import { createServerFn } from "@tanstack/react-start";
import { setResponseHeader } from "@tanstack/react-start/server";
import { z } from "zod";
import { bundledPhotos, type MenuItem } from "../../content/business";
import { priceLabel } from "../../content/rules";
import {
  orderInput,
  orderResult,
  paymentInput,
  paymentResult,
  type OrderInput,
} from "./order-schema";
import { menuPhotoUrl } from "./menu-photo";

export const getShop = createServerFn({ method: "GET" }).handler(async () => {
  setResponseHeader("Cache-Control", "no-store");
  const { publicDb } = await import("./public-db.server");
  const db = publicDb();
  const [dishes, settings] = await Promise.all([
    db
      .from("menu_items")
      .select(
        "id, name, description, category, price, photo_path, bundled_photo, dietary, spice, is_available",
      )
      .order("sort_order")
      .order("created_at")
      .order("id"),
    db.from("order_settings").select("delivery_base_fee, delivery_per_km").single(),
  ]);
  if (dishes.error || settings.error) {
    console.error("menu", dishes.error ?? settings.error);
    throw new Error("The menu could not be loaded.");
  }
  const menu = dishes.data.map((d): MenuItem => {
    const image = bundledPhotos.find((name) => name === d.bundled_photo);
    return {
      id: d.id,
      name: d.name,
      description: d.description,
      category: d.category,
      price: d.price,
      dietary: d.dietary,
      spice: d.spice,
      soldOut: !d.is_available,
      ...(d.photo_path ? { photoUrl: menuPhotoUrl(d.photo_path) } : image ? { image } : {}),
    };
  });
  return {
    menu,
    rates: {
      baseFee: settings.data.delivery_base_fee,
      perKm: settings.data.delivery_per_km,
    },
  };
});

export const placeOrder = createServerFn({ method: "POST" })
  .inputValidator((d: OrderInput) => orderInput.parse(d))
  .handler(async ({ data }) => {
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { data: raw, error } = await supabaseAdmin.rpc("place_order", {
      p_submission_key: data.submissionKey,
      p_items: data.items,
      p_expected_food: data.expectedFood,
      p_fulfilment: data.fulfilment,
      p_name: data.name,
      p_phone: data.phone,
      p_area: data.area,
      p_address: data.address,
      // null is allowed; the generated types omit it.
      p_latitude: (data.location?.latitude ?? null) as number,
      p_longitude: (data.location?.longitude ?? null) as number,
      p_instructions: data.instructions,
    });
    if (error) {
      console.error("place order", error);
      throw new Error("The order could not be saved.");
    }
    const result = orderResult.parse(raw);
    if (result.status !== "placed") return result;
    if (result.is_new && !data.website) {
      const { tellOwner } = await import("./owner-email.server");
      await tellOwner(`order-${result.order_number}`, `New order ${result.order_number}`, [
        data.fulfilment === "delivery" ? "Delivery" : "Takeaway",
        `Total: ${result.total === null ? "delivery fee to be confirmed" : priceLabel(result.total)}`,
        `Name: ${data.name}`,
        `Phone: ${data.phone}`,
        "Open Staff login on the website to see the dishes and confirm the payment.",
      ]);
    }
    return { status: result.status, key: result.access_key };
  });

// The key in the customer's link is the only way in, so it returns that one order and nothing else.
export const getOrder = createServerFn({ method: "GET" })
  .inputValidator((d: { key: string }) => z.object({ key: z.string().max(100) }).parse(d))
  .handler(async ({ data }) => {
    setResponseHeader("Cache-Control", "no-store");
    if (!z.uuid().safeParse(data.key).success) return null;
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const [found, settings] = await Promise.all([
      supabaseAdmin
        .from("orders")
        .select(
          `order_number, status, fulfilment, customer_name, customer_phone, area, address, latitude,
           longitude, instructions, food_total, delivery_fee, total,
           order_items(id, name, unit_price, quantity), order_payments(mpesa_code, status, created_at)`,
        )
        .eq("access_key", data.key)
        .maybeSingle(),
      supabaseAdmin.from("order_settings").select("till_number").single(),
    ]);
    if (found.error || settings.error) {
      console.error("order", found.error ?? settings.error);
      throw new Error("The order could not be loaded.");
    }
    const o = found.data;
    if (!o) return null;
    const payment = [...o.order_payments].sort((a, b) =>
      b.created_at.localeCompare(a.created_at),
    )[0];
    return {
      number: o.order_number,
      status: o.status,
      fulfilment: o.fulfilment,
      name: o.customer_name,
      phone: o.customer_phone,
      delivery: {
        area: o.area ?? "",
        address: o.address ?? "",
        location:
          o.latitude !== null && o.longitude !== null
            ? { latitude: o.latitude, longitude: o.longitude }
            : null,
      },
      instructions: o.instructions,
      items: o.order_items,
      foodTotal: o.food_total,
      deliveryFee: o.delivery_fee,
      total: o.total,
      payment: payment ? { code: payment.mpesa_code, status: payment.status } : null,
      // Empty until staff add it; then nobody is asked to pay.
      tillNumber: settings.data.till_number,
    };
  });

export const submitPayment = createServerFn({ method: "POST" })
  .inputValidator((d: z.input<typeof paymentInput>) => paymentInput.parse(d))
  .handler(async ({ data }) => {
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { data: raw, error } = await supabaseAdmin.rpc("submit_payment", {
      p_access_key: data.key,
      p_code: data.code,
    });
    if (error) {
      console.error("submit payment", error);
      throw new Error("The code could not be saved.");
    }
    return paymentResult.parse(raw);
  });
