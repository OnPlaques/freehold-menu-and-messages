import { describe, it, expect } from "vitest";
import {
  validKenyanPhone,
  todayEAT,
  validReservation,
  basketTotal,
  canSendOrder,
  whatsappUrl,
  callUrl,
} from "../../content/rules";
import { menu, business } from "../../content/business";
describe("Owner service rules", () => {
  it("uses the owner’s updated opening hours", () => {
    expect(business.hours).toBe("7:30 AM – 9:00 PM");
  });
  it("uses the owner’s number for calls and WhatsApp", () => {
    expect(business.phone).toBe("0720978986");
    expect(business.whatsapp).toBe("0720978986");
    expect(callUrl(business.phone)).toBe("tel:+254720978986");
    expect(whatsappUrl(business.whatsapp, "Hello")).toBe("https://wa.me/254720978986?text=Hello");
  });
  it("matches the owner’s photographed menu and directly supplied chicken prices", () => {
    expect(Object.fromEntries(menu.map((item) => [item.id, item.price]))).toEqual({
      "quarter-kuku-plain": 350,
      "half-kuku-plain": 700,
      "three-quarter-kuku-plain": 900,
      "quarter-kuku-ugali": 400,
      "quarter-kuku-chapati": 390,
      "quarter-kuku-mokimo": 430,
      "kuku-full": 1400,
      chapati: 40,
      "one-egg": 35,
      "spanish-omelette": 100,
      bandika: 50,
      tea: 40,
      chocolate: 50,
      kahawa: 50,
      "milk-glass": 70,
      "soda-300": 50,
      "club-soda-500": 70,
      delmonte: 300,
      afia: 70,
      "water-500": 40,
      "water-1l": 70,
    });
  });
  it("accepts the three Kenyan phone formats", () => {
    expect(validKenyanPhone("0712345678")).toBe(true);
    expect(validKenyanPhone("0112345678")).toBe(true);
    expect(validKenyanPhone("+254712345678")).toBe(true);
    expect(validKenyanPhone("12345")).toBe(false);
    expect(validKenyanPhone("0812345678")).toBe(false);
  });
  it("uses East Africa Time at midnight", () =>
    expect(todayEAT(new Date("2026-12-24T22:00:00Z"))).toBe("2026-12-25"));
  it("rejects past reservation dates and past times", () => {
    const now = new Date("2026-12-24T12:00:00Z");
    expect(validReservation("2026-12-23", "18:00", now)).toBe(false);
    expect(validReservation("2026-12-24", "14:00", now)).toBe(false);
    expect(validReservation("2026-12-25", "18:00", now)).toBe(true);
  });
  it("never invents an order total from missing prices", () => {
    expect(
      basketTotal(
        menu.map((item) => ({ ...item, price: null })),
        { "kuku-full": 2 },
      ),
    ).toBeNull();
    expect(basketTotal(menu, {})).toBe(0);
  });
  it("calculates chicken totals using the owner’s supplied prices", () => {
    expect(basketTotal(menu, { "kuku-full": 2 })).toBe(2800);
    expect(
      basketTotal(menu, {
        "quarter-kuku-plain": 2,
        "three-quarter-kuku-plain": 1,
        "quarter-kuku-mokimo": 1,
      }),
    ).toBe(2030);
  });
  it("calculates quantity totals using the supplied prices", () => {
    expect(basketTotal(menu, { tea: 2, chapati: 1 })).toBe(120);
    expect(basketTotal(menu, { delmonte: 1, "one-egg": 2 })).toBe(370);
  });
  it("lets a filled basket be sent for the cafe to confirm prices", () => {
    expect(canSendOrder(menu, { tea: 1 })).toBe(true);
    expect(canSendOrder(menu, {})).toBe(false);
    expect(canSendOrder(menu, { tea: 0 })).toBe(false);
  });
  it("encodes WhatsApp requests without implying confirmation", () =>
    expect(whatsappUrl("0712345678", "Request: 2 × chicken")).toBe(
      "https://wa.me/254712345678?text=Request%3A%202%20%C3%97%20chicken",
    ));
});
