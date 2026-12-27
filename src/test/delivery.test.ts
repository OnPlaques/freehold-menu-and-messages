import { describe, expect, it } from "vitest";
import {
  deliveryDetailsError,
  deliveryFee,
  deliveryLocationUrl,
  deliveryMessage,
  distanceFromCafeKm,
} from "../../content/delivery";

describe("Delivery request location", () => {
  it("accepts shared location instead of a typed address", () => {
    expect(
      deliveryDetailsError({
        area: "",
        address: "",
        location: { latitude: -0.3136, longitude: 36.06441 },
      }),
    ).toBe("");
  });
  it("requires area and precise address when location is not shared", () => {
    expect(deliveryDetailsError({ area: "", address: "", location: null })).not.toBe("");
    expect(deliveryDetailsError({ area: "London", address: " ", location: null })).not.toBe("");
    expect(
      deliveryDetailsError({ area: "London", address: "Building entrance", location: null }),
    ).toBe("");
  });
  it("includes the selected area, address and shared map pin in delivery requests", () => {
    expect(
      deliveryMessage("Delivery", {
        area: "London",
        address: "Building entrance",
        location: { latitude: -0.3136, longitude: 36.06441 },
      }),
    ).toBe(
      "Delivery area: London\nDelivery address: Building entrance\nDelivery location: https://www.google.com/maps?q=-0.3136,36.06441\nDistance from cafe: about 0.0 km (straight line)",
    );
  });
  it("never sends a retained delivery location with a pickup request", () => {
    expect(
      deliveryMessage("Pickup", {
        area: "London",
        address: "Entrance",
        location: { latitude: -0.3136, longitude: 36.06441 },
      }),
    ).toBe("Delivery address: N/A");
  });
  it("does not generate map links for invalid coordinates", () => {
    expect(deliveryLocationUrl({ latitude: NaN, longitude: 36 })).toBe("");
    expect(deliveryLocationUrl({ latitude: -91, longitude: 36 })).toBe("");
    expect(deliveryLocationUrl({ latitude: 0, longitude: 181 })).toBe("");
  });
  it("measures distance and only prices it once rates are set", () => {
    expect(distanceFromCafeKm({ latitude: -0.4136, longitude: 36.06441 })).toBeCloseTo(11.1, 1);
    expect(deliveryFee(4, { baseFee: null, perKm: null })).toBeNull();
    expect(deliveryFee(4.2, { baseFee: 100, perKm: 30 })).toBe(230);
  });
});
