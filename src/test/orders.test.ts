// @vitest-environment node
import { readdirSync, readFileSync } from "node:fs";
import { PGlite } from "@electric-sql/pglite";
import { btree_gist } from "@electric-sql/pglite/contrib/btree_gist";
import { beforeAll, beforeEach, describe, expect, it } from "vitest";
import { validMpesaCode } from "@/lib/order-schema";
import { menu } from "../../content/business";
import { deliveryFee, distanceFromCafeKm } from "../../content/delivery";

// Runs the real database rules in a private in-memory database.
const db = new PGlite({ extensions: { btree_gist } });
const phone = "+254712345678";
const gilgil = { latitude: -0.4983, longitude: 36.3183 };
const mogotio = { latitude: -0.0211, longitude: 35.9667 };
const nairobi = { latitude: -1.2864, longitude: 36.8172 };
let admin = "";
let rider = "";
let riderRow = "";
let otherRiderRow = "";
let stranger = "";

async function one<T>(sql: string, params: unknown[] = []) {
  const { rows } = await db.query<Record<string, T>>(sql, params);
  return Object.values(rows[0] ?? {})[0] as T;
}
async function as<T = Record<string, unknown>>(uid: string, sql: string, role = "authenticated") {
  await db.exec(`set role ${role}; set test.uid = '${uid}'`);
  try {
    return (await db.query<T>(sql)).rows;
  } finally {
    await db.exec("reset role; reset test.uid");
  }
}
const visitor = (sql: string) => as("", sql, "anon");
const user = (email: string, confirmed = true) =>
  one<string>("insert into auth.users (email, email_confirmed_at) values ($1, $2) returning id", [
    email,
    confirmed ? new Date().toISOString() : null,
  ]);

type Placed = { status: string; access_key: string; total: number | null; is_new: boolean };
type Spot = { latitude: number; longitude: number } | null;
const place = (
  o: {
    items?: { id: string; quantity: number }[];
    food?: number;
    how?: "takeaway" | "delivery";
    at?: Spot;
    key?: string;
  } = {},
) =>
  one<Placed>(
    "select place_order($1, $2, $3, $4, 'Achieng', $5, 'London', 'Blue gate', $6, $7, '')",
    [
      o.key ?? crypto.randomUUID(),
      JSON.stringify(o.items ?? [{ id: "half-kuku-plain", quantity: 1 }]),
      o.food ?? 700,
      o.how ?? "takeaway",
      phone,
      o.at?.latitude ?? null,
      o.at?.longitude ?? null,
    ],
  );
const idOf = (o: Placed) =>
  one<string>("select id from orders where access_key = $1", [o.access_key]);
const statusOf = (id: string) => one<string>("select status from orders where id = $1", [id]);
const pay = (o: Placed, code: string) =>
  one<string>("select submit_payment($1, $2)", [o.access_key, code]);
const paidDelivery = async () => {
  const order = await place({ how: "delivery", at: gilgil });
  const id = await idOf(order);
  await as(admin, `select set_order_fee('${id}', 200)`);
  await as(admin, `select confirm_payment('${id}')`);
  return id;
};
const rates = (base: number | null, perKm: number | null) =>
  db.query("update order_settings set delivery_base_fee = $1, delivery_per_km = $2", [base, perKm]);

beforeAll(async () => {
  await db.exec(`
    create schema extensions; create schema auth; create schema storage;
    create role anon; create role authenticated; create role service_role bypassrls;
    grant usage on schema public, auth, extensions to anon, authenticated, service_role;
    create table auth.users (id uuid primary key default gen_random_uuid(), email text, email_confirmed_at timestamptz);
    create function auth.uid() returns uuid language sql stable as
      $$ select nullif(current_setting('test.uid', true), '')::uuid $$;
    create table storage.objects (id uuid, bucket_id text);
  `);
  for (const file of readdirSync("drizzle/migrations").sort()) {
    if (file.endsWith(".sql")) await db.exec(readFileSync(`drizzle/migrations/${file}`, "utf8"));
  }
  admin = await user("freeholdchickencafe@gmail.com");
  rider = await user("rider@example.com");
  stranger = await user("someone@example.com");
  const add = (name: string, email: string) =>
    as<{ id: string }>(
      admin,
      `insert into riders (name, email) values ('${name}', '${email}') returning id`,
    );
  riderRow = (await add("Otieno", "rider@example.com"))[0]?.id ?? "";
  otherRiderRow = (await add("Kamau", "other@example.com"))[0]?.id ?? "";
}, 60_000);
beforeEach(async () => {
  await db.exec("reset role; truncate orders cascade; truncate lucky_fridays, lucky_winners;");
  await db.exec("truncate table_bookings; update menu_items set is_available = true;");
  await rates(null, null);
});

describe("Starting point", () => {
  it("has the owner’s menu and no made-up till number or rates", async () => {
    const { rows } = await db.query<{ id: string; price: number }>(
      "select id, price from menu_items order by sort_order",
    );
    expect(rows).toEqual(menu.map(({ id, price }) => ({ id, price })));
    const settings = await db.query("select * from order_settings");
    expect(settings.rows).toEqual([
      { id: true, till_number: null, delivery_base_fee: null, delivery_per_km: null },
    ]);
  });
});

describe("Order totals", () => {
  it("come from the menu, never from the customer’s page", async () => {
    const items = [
      { id: "kuku-full", quantity: 2 },
      { id: "tea", quantity: 1 },
    ];
    expect((await place({ items, food: 1 })).status).toBe("changed");
    expect(await one("select count(*)::int from orders")).toBe(0);
    expect((await place({ items, food: 2840 })).total).toBe(2840);
  });
  it("leave the delivery fee to the cafe while rates are unset", async () => {
    expect((await place({ how: "delivery", at: gilgil })).total).toBeNull();
  });
  it("add a fee by distance, the same one the page showed", async () => {
    await rates(100, 30);
    const order = await place({ how: "delivery", at: gilgil });
    const shown = deliveryFee(distanceFromCafeKm(gilgil), { baseFee: 100, perKm: 30 });
    expect(shown).toBeGreaterThan(1000);
    expect(order.total).toBe(700 + (shown ?? 0));
    // Without a shared location there is no distance, so the cafe still confirms.
    expect((await place({ how: "delivery" })).total).toBeNull();
  });
  it("cover Gilgil and Mogotio but not Nairobi", async () => {
    expect((await place({ how: "delivery", at: gilgil })).status).toBe("placed");
    expect((await place({ how: "delivery", at: mogotio })).status).toBe("placed");
    expect((await place({ how: "delivery", at: nairobi })).status).toBe("too_far");
  });
  it("refuse a dish that is not available", async () => {
    await db.exec("update menu_items set is_available = false where id = 'half-kuku-plain'");
    expect(await place()).toEqual({ status: "unavailable", items: ["half-kuku-plain"] });
  });
  it("do not order twice when the same attempt is sent again", async () => {
    const key = crypto.randomUUID();
    const first = await place({ key });
    const again = await place({ key });
    expect([first.is_new, again.is_new]).toEqual([true, false]);
    expect(again.access_key).toBe(first.access_key);
  });
});

describe("Payment", () => {
  it("accepts M-Pesa codes however they are typed", () => {
    expect(validMpesaCode(" tla1b2c3d4 ")).toBe(true);
    expect(validMpesaCode("TLA1B2C3")).toBe(false);
  });
  it("leaves the order unpaid until an admin confirms it", async () => {
    const order = await place();
    const id = await idOf(order);
    expect(await pay(order, "TLA1B2C3D4")).toBe("submitted");
    expect(await statusOf(id)).toBe("new");
    await expect(as(admin, `select finish_order('${id}')`)).rejects.toThrow("order changed");
    await expect(db.query("update orders set status = 'done'")).rejects.toThrow(
      /paid_before_complete/,
    );
    await as(admin, `select confirm_payment('${id}')`);
    expect(await statusOf(id)).toBe("paid");
    await as(admin, `select finish_order('${id}')`);
    expect(await statusOf(id)).toBe("done");
  });
  it("lets one code pay for one order only, and lets a wrong code be corrected", async () => {
    const first = await place();
    const second = await place();
    await pay(first, "TLA1B2C3D4");
    expect(await pay(second, "TLA1B2C3D4")).toBe("used");
    await as(admin, `select reject_payment('${await idOf(first)}')`);
    expect(await pay(first, "TLA1B2C3D5")).toBe("submitted");
  });
  it("cannot be confirmed before the delivery fee is known", async () => {
    const id = await idOf(await place({ how: "delivery", at: gilgil }));
    await expect(as(admin, `select confirm_payment('${id}')`)).rejects.toThrow("order changed");
    await as(admin, `select set_order_fee('${id}', 200)`);
    await as(admin, `select confirm_payment('${id}')`);
    expect(await statusOf(id)).toBe("paid");
  });
});

describe("Riders", () => {
  it("see only orders assigned to them, without payment codes", async () => {
    const mine = await paidDelivery();
    const theirs = await paidDelivery();
    const read = "select id, latitude from orders";
    expect(await as(rider, read)).toEqual([]);
    await as(admin, `select assign_order('${mine}', '${riderRow}')`);
    await as(admin, `select assign_order('${theirs}', '${otherRiderRow}')`);
    expect(await as(rider, read)).toEqual([{ id: mine, latitude: gilgil.latitude }]);
    expect(await as(rider, "select distinct order_id from order_items")).toEqual([
      { order_id: mine },
    ]);
    expect(await as(rider, "select * from order_payments")).toEqual([]);
    expect(await as(rider, "select guest_name from table_bookings")).toEqual([]);
    expect(await as(rider, "select name from riders")).toEqual([{ name: "Otieno" }]);
    expect(await as(admin, read)).toHaveLength(2);
  });
  it("can mark their own order delivered, and no other", async () => {
    const mine = await paidDelivery();
    const theirs = await paidDelivery();
    await as(admin, `select assign_order('${mine}', '${riderRow}')`);
    await as(admin, `select assign_order('${theirs}', '${otherRiderRow}')`);
    await expect(as(rider, `select finish_order('${theirs}')`)).rejects.toThrow("order changed");
    await as(rider, `select finish_order('${mine}')`);
    expect([await statusOf(mine), await statusOf(theirs)]).toEqual(["done", "assigned"]);
    expect(await as(rider, "select id from orders")).toEqual([]);
  });
  it("get access only with a confirmed login, and lose it when switched off", async () => {
    const roles = (id: string) =>
      one<number>("select count(*)::int from user_roles where user_id = $1 and role = 'rider'", [
        id,
      ]);
    const other = await user("Other@example.com", false);
    expect(await roles(other)).toBe(0);
    await db.query("update auth.users set email_confirmed_at = now() where id = $1", [other]);
    expect(await roles(other)).toBe(1);
    const id = await paidDelivery();
    await as(admin, `select assign_order('${id}', '${otherRiderRow}')`);
    expect(await as(other, "select id from orders")).toEqual([{ id }]);
    await as(admin, `update riders set is_active = false where id = '${otherRiderRow}'`);
    expect(await roles(other)).toBe(0);
    expect(await as(other, "select id from orders")).toEqual([]);
    await db.query("update riders set is_active = true where id = $1", [otherRiderRow]);
  });
});

describe("Everyone else", () => {
  it("cannot read orders or change prices, fees or payments", async () => {
    const order = await place();
    const id = await idOf(order);
    await pay(order, "TLA1B2C3D4");
    for (const table of ["orders", "order_items", "order_payments", "riders", "lucky_winners"]) {
      await expect(visitor(`select * from ${table}`)).rejects.toThrow(/permission denied/);
    }
    await expect(
      visitor("select place_order(null,null,null,null,null,null,null,null,null,null,null)"),
    ).rejects.toThrow(/permission denied/);
    for (const who of [stranger, rider]) {
      expect(await as(who, "select id from orders")).toEqual([]);
      expect(await as(who, "select id from order_items")).toEqual([]);
      expect(await as(who, "select id from order_payments")).toEqual([]);
      await expect(as(who, "update orders set delivery_fee = 0, status = 'paid'")).rejects.toThrow(
        /permission denied/,
      );
      for (const call of [
        `confirm_payment('${id}')`,
        `set_order_fee('${id}', 0)`,
        `assign_order('${id}', '${riderRow}')`,
        `cancel_order('${id}')`,
        "draw_lucky_table('{}')",
      ]) {
        await expect(as(who, `select ${call}`)).rejects.toThrow("staff only");
      }
      await as(who, "update menu_items set price = 1");
      await as(who, "update order_settings set till_number = '99999'");
      await expect(
        as(who, "insert into riders (name, email) values ('X', 'x@example.com')"),
      ).rejects.toThrow(/row-level security/);
    }
    // Not even staff can read the private link that opens a customer's order.
    await expect(as(admin, "select access_key from orders")).rejects.toThrow(/permission denied/);
    expect(await one("select min(price)::int from menu_items")).toBe(35);
    expect(await one("select till_number from order_settings")).toBeNull();
    expect(await statusOf(id)).toBe("new");
  });
});

describe("Lucky Friday", () => {
  const friday = "2027-01-08"; // the second Friday
  const today = (date: string) =>
    db.exec(
      `create or replace function public.cafe_today() returns date language sql stable as $$ select date '${date}' $$`,
    );
  const plan = (date: string, repeats = "once") =>
    as(admin, `insert into lucky_fridays (starts_on, repeats) values ('${date}', '${repeats}')`);
  const tables = async () =>
    (await db.query<{ id: string; name: string }>("select id, name from dining_tables")).rows;
  const draw = (ids: string[]) =>
    as(admin, `select draw_lucky_table('{${ids.join(",")}}') as won`) as Promise<
      { won: { table_name: string; guest_name: string | null } }[]
    >;

  it("must be a Friday that has not passed", async () => {
    await today("2027-01-04");
    await expect(plan("2027-01-07")).rejects.toThrow(/must_be_a_friday/);
    await expect(plan("2027-01-01")).rejects.toThrow(/row-level security/);
    await plan(friday);
  });
  it("repeats on the same Friday of each month, or the last one", async () => {
    const lucky = (start: string, repeats: string, date: string) =>
      one<boolean>("select is_lucky_friday($1, $2, $3)", [start, repeats, date]);
    expect(await lucky(friday, "once", "2027-02-12")).toBe(false);
    expect(await lucky(friday, "monthly", "2027-02-12")).toBe(true);
    expect(await lucky(friday, "monthly", "2027-02-05")).toBe(false);
    expect(await lucky("2027-01-29", "monthly", "2027-02-26")).toBe(true);
    expect(await lucky("2027-01-29", "monthly", "2027-04-23")).toBe(false);
    expect(await lucky("2027-01-29", "monthly", "2027-04-30")).toBe(true);
  });
  it("draws one table a day, walk-in tables included, and keeps the winner", async () => {
    await today(friday);
    await plan(friday);
    const [walkIn] = await tables(); // nobody booked it
    const won = await draw([walkIn?.id ?? ""]);
    expect(won[0]?.won).toEqual({ table_name: walkIn?.name, guest_name: null });
    await expect(draw([walkIn?.id ?? ""])).rejects.toThrow("already drawn");
    expect(await as(admin, "select table_name from lucky_winners")).toHaveLength(1);
    await expect(as(admin, "delete from lucky_winners")).rejects.toThrow(/permission denied/);
  });
  it("gives every ticked table a chance, and only those", async () => {
    await today(friday);
    await plan(friday);
    const all = await tables();
    const ticked = all.slice(0, 2);
    const winners = new Set<string>();
    for (let i = 0; i < 40; i++) {
      winners.add((await draw(ticked.map((t) => t.id)))[0]?.won.table_name ?? "");
      await db.exec("truncate lucky_winners");
    }
    expect([...winners].sort()).toEqual(ticked.map((t) => t.name).sort());
  });
  it("does not draw on any other day", async () => {
    await today("2027-01-15");
    await db.query("insert into lucky_fridays (starts_on) values ($1)", [friday]);
    const all = await tables();
    await expect(draw(all.map((t) => t.id))).rejects.toThrow("not a lucky friday");
  });
});
