// @vitest-environment node
import { readFileSync } from "node:fs";
import { PGlite } from "@electric-sql/pglite";
import { btree_gist } from "@electric-sql/pglite/contrib/btree_gist";
import { beforeAll, beforeEach, describe, expect, it } from "vitest";
import {
  addDays,
  arrivalTimes,
  eatParts,
  firstBookableDate,
  startsAtIso,
  timeLabel,
} from "@/lib/booking-time";

// Runs the real database rules in a private in-memory database.
const db = new PGlite({ extensions: { btree_gist } });
const today = eatParts(Date.now()).date;
const day = addDays(today, 5);
const at = (time: string, date = day) => startsAtIso(date, time);
const phone = "+254712345678";
let small = "";
let big = "";

async function one<T>(sql: string, params: unknown[] = []) {
  const { rows } = await db.query<Record<string, T>>(sql, params);
  return Object.values(rows[0] ?? {})[0] as T;
}
type Result = { status: string; id?: string; until_at?: string | null };
const book = (table: string, time: string, until: string | null = null, guests = 2, who = phone) =>
  one<Result>("select book_table(gen_random_uuid(), $1, $2, $3, 'Achieng', $4, '', $5)", [
    table,
    time,
    guests,
    who,
    until,
  ]);
const ask = (time: string, guests: number, who = phone) =>
  one<Result>("select request_table($1, $2, 'Wanjiru', $3)", [time, guests, who]);
const close = (id: string | undefined, status: string) =>
  db.query("update table_bookings set status = $2 where id = $1", [id, status]);
const estimate = async (time: string, guests: number) => {
  const value = await one<Date | null>("select next_free_estimate($1, $2)", [time, guests]);
  return value ? eatParts(value.getTime()).time : null;
};
const slot = async (table: string, time: string) => {
  const { rows } = await db.query<{ is_free: boolean; until_at: Date | null }>(
    "select * from table_slot($1, $2)",
    [table, time],
  );
  const row = rows[0];
  return {
    free: row?.is_free,
    until: row?.until_at ? eatParts(row.until_at.getTime()).time : null,
  };
};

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
  await db.exec(readFileSync("drizzle/migrations/0000_table_booking.sql", "utf8"));
  await db.exec(readFileSync("drizzle/migrations/0001_staff_email_role_changes.sql", "utf8"));
}, 60_000);
beforeEach(async () => {
  await db.exec("reset role; truncate table_bookings, table_requests; delete from dining_tables;");
  await db.exec("update booking_settings set turn_minutes = 90");
  small = await one("insert into dining_tables (name, seats) values ('Small', 2) returning id");
  big = await one("insert into dining_tables (name, seats) values ('Big', 6) returning id");
});

describe("Arrival times", () => {
  const hours = { opensAt: "07:30", lastArrival: "21:00" };
  const noon = Date.parse(at("12:00"));
  it("run from opening to closing time", () => {
    const times = arrivalTimes(hours, addDays(day, 1), noon);
    expect(times[0]).toBe("07:30");
    expect(times.at(-1)).toBe("21:00");
  });
  it("leave out times already gone, and move to tomorrow after closing", () => {
    expect(arrivalTimes(hours, day, noon)[0]).toBe("12:15");
    expect(firstBookableDate(hours, noon)).toBe(day);
    expect(firstBookableDate(hours, Date.parse(at("21:30")))).toBe(addDays(day, 1));
  });
  it("read as a clock", () => {
    expect(timeLabel("00:15")).toBe("12:15 AM");
    expect(timeLabel("18:00")).toBe("6:00 PM");
  });
});

describe("Booking a table", () => {
  it("stays booked for the rest of the day until staff free it", async () => {
    const first = await book(small, at("13:00"));
    expect(first.status).toBe("booked");
    expect((await book(small, at("13:00"))).status).toBe("taken");
    expect((await book(small, at("20:00"))).status).toBe("taken");
    await close(first.id, "freed");
    expect((await book(small, at("20:00"))).status).toBe("booked");
  });
  it("can be taken at least 1 hour before a later booking, until that booking", async () => {
    await book(small, at("19:00"));
    expect(await slot(small, at("18:00"))).toEqual({ free: true, until: "19:00" });
    expect((await slot(small, at("18:15"))).free).toBe(false);
    expect((await book(small, at("18:15"))).status).toBe("taken");
    const early = await book(small, at("18:00"), at("19:00"));
    expect(early.status).toBe("booked");
    expect(eatParts(early.until_at ?? "").time).toBe("19:00");
  });
  it("tells the guest when the end time changed instead of booking silently", async () => {
    await book(small, at("19:00"));
    expect((await book(small, at("17:00"))).status).toBe("changed");
  });
  it("leaves other days open, but an unfreed table still blocks today", async () => {
    await book(small, at("13:00"));
    expect((await slot(small, at("13:00", addDays(day, 1)))).free).toBe(true);
    await db.query(
      `insert into table_bookings (submission_key, table_id, guest_name, guest_phone, guests, starts_at)
       values (gen_random_uuid(), $1, 'A', $2, 2, $3)`,
      [big, phone, at("18:00", addDays(today, -1))],
    );
    expect((await slot(big, at("20:00", today))).free).toBe(false);
    expect((await slot(big, at("20:00"))).free).toBe(true);
  });
  it("refuses closed hours, past times and groups too big for the table", async () => {
    expect((await book(small, at("07:15"))).status).toBe("closed");
    expect((await book(small, at("21:15"))).status).toBe("closed");
    expect((await book(small, at("12:00", addDays(today, -1)))).status).toBe("past");
    expect((await book(small, at("12:00"), null, 3)).status).toBe("taken");
  });
  it("does not book twice when the same attempt is sent again", async () => {
    const key = "11111111-1111-4111-8111-111111111111";
    const send = () =>
      one<Result>("select book_table($1, $2, $3, 2, 'A', $4, '', null)", [
        key,
        small,
        at("12:00"),
        phone,
      ]);
    expect((await send()).id).toBe((await send()).id);
    expect(Number(await one("select count(*) from table_bookings"))).toBe(1);
  });
  it("is blocked by the database even when the booking steps are skipped", async () => {
    const insert = (time: string) =>
      db.query(
        `insert into table_bookings (submission_key, table_id, guest_name, guest_phone, guests, starts_at)
         values (gen_random_uuid(), $1, 'A', $2, 2, $3)`,
        [small, phone, at(time)],
      );
    await insert("13:00");
    await expect(insert("13:30")).rejects.toThrow(/no_double_booking/);
  });
});

describe("When every table is booked", () => {
  it("expects a table 90 minutes after its booking, or what staff set", async () => {
    await book(big, at("18:00"));
    expect(await estimate(at("18:30"), 5)).toBe("19:30");
    await db.exec("update booking_settings set turn_minutes = 60");
    expect(await estimate(at("18:30"), 5)).toBe("19:00");
  });
  it("gives no time after 10 PM or once the estimate has passed", async () => {
    await book(big, at("20:30"));
    expect(await estimate(at("20:45"), 5)).toBe("22:00");
    await db.exec("delete from table_bookings");
    await book(big, at("20:45"));
    expect(await estimate(at("21:00"), 5)).toBeNull();
    await db.exec("delete from table_bookings");
    await db.query(
      `insert into table_bookings (submission_key, table_id, guest_name, guest_phone, guests, starts_at)
       values (gen_random_uuid(), $1, 'A', $2, 2, now() - interval '91 minutes')`,
      [big, phone],
    );
    const visit = (await one<Date>("select starts_at from table_bookings")).toISOString();
    expect(await estimate(visit, 5)).toBeNull();
  });
  it("offers a freed table to the first request that fits it", async () => {
    const smallBooking = await book(small, at("18:00"));
    await book(big, at("18:00"));
    await ask(at("18:00"), 5, "+254700000001");
    await ask(at("18:00"), 2, "+254700000002");
    await ask(at("18:00"), 1, "+254700000003");
    const offered = async () =>
      (
        await db.query<{ guest_phone: string; table_id: string }>(
          "select r.guest_phone, m.table_id from waiting_matches() m join table_requests r on r.id = m.request_id",
        )
      ).rows;
    expect(await offered()).toEqual([]);
    await close(smallBooking.id, "freed");
    expect(await offered()).toEqual([{ guest_phone: "+254700000002", table_id: small }]);
    // Booking it themselves takes them off the list, and the table with them.
    await book(small, at("18:00"), null, 2, "+254700000002");
    expect(await offered()).toEqual([]);
    expect(await one("select status from table_requests where guest_phone = '+254700000002'")).toBe(
      "booked",
    );
  });
  it("sends a guest back to the tables when one is free after all", async () => {
    expect((await ask(at("18:00"), 2)).status).toBe("free");
  });
});

describe("Who can see bookings", () => {
  const as = async (role: string, uid: string, sql: string) => {
    await db.exec(`set role ${role}; set test.uid = '${uid}'`);
    try {
      return (await db.query(sql)).rows;
    } finally {
      await db.exec("reset role; reset test.uid");
    }
  };
  it("only confirmed staff emails, never visitors or other accounts", async () => {
    await book(small, at("18:00"));
    const user = (email: string, confirmed: boolean) =>
      one<string>(
        "insert into auth.users (email, email_confirmed_at) values ($1, $2) returning id",
        [email, confirmed ? new Date().toISOString() : null],
      );
    const staff = await user("FreeholdChickenCafe@gmail.com", false);
    const stranger = await user("someone@example.com", true);
    const read = "select guest_name from table_bookings";
    for (const table of ["table_bookings", "table_requests", "dining_tables", "staff_emails"]) {
      await expect(as("anon", "", `select * from ${table}`)).rejects.toThrow(/permission denied/);
    }
    expect(await as("authenticated", stranger, read)).toEqual([]);
    expect(await as("authenticated", staff, read)).toEqual([]);
    await db.query("update auth.users set email_confirmed_at = now() where id = $1", [staff]);
    expect(await as("authenticated", staff, read)).toEqual([{ guest_name: "Achieng" }]);
    await expect(
      as(
        "authenticated",
        stranger,
        `insert into user_roles (user_id, role) values ('${stranger}', 'admin')`,
      ),
    ).rejects.toThrow(/permission denied/);
    await as("authenticated", stranger, "update table_bookings set status = 'cancelled'");
    expect(await one("select status from table_bookings")).toBe("booked");
    await db.query("update auth.users set email = 'different@example.com' where id = $1", [staff]);
    expect(await as("authenticated", staff, read)).toEqual([]);
  });
});
