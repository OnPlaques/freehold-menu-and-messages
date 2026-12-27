import { describe, expect, it } from "vitest";
import { deliveryDetailsError, deliveryLocationUrl, deliveryMessage } from "../../content/delivery";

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
      "Delivery area: London\nDelivery address: Building entrance\nDelivery location: https://www.google.com/maps?q=-0.3136,36.06441",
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
});
