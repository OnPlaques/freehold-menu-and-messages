import { describe, it, expect } from "vitest";
import {
  validKenyanPhone,
  todayEAT,
  validReservation,
  basketTotal,
  canSendOrder,
  whatsappUrl,
} from "../../content/rules";
import { menu, business } from "../../content/business";
describe("Owner service rules", () => {
  it("uses the owner’s number for calls and WhatsApp", () => {
    expect(business.phone).toBe("0720978986");
    expect(business.whatsapp).toBe("0720978986");
    expect(whatsappUrl(business.whatsapp, "Hello")).toBe("https://wa.me/254720978986?text=Hello");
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
    expect(basketTotal(menu, { roast: 2 })).toBeNull();
    expect(basketTotal(menu, {})).toBe(0);
  });
  it("calculates quantity totals for confirmed prices", () => {
    expect(
      basketTotal(
        menu.map((i) => ({ ...i, price: 300 })),
        { roast: 2, fried: 1 },
      ),
    ).toBe(900);
  });
  it("lets a filled basket be sent for the cafe to confirm prices", () => {
    expect(canSendOrder(menu, { roast: 1 })).toBe(true);
    expect(canSendOrder(menu, {})).toBe(false);
    expect(canSendOrder(menu, { roast: 0 })).toBe(false);
  });
  it("encodes WhatsApp requests without implying confirmation", () =>
    expect(whatsappUrl("0712345678", "Request: 2 × chicken")).toBe(
      "https://wa.me/254712345678?text=Request%3A%202%20%C3%97%20chicken",
    ));
});
