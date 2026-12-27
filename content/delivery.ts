// Area names: Nakuru County Assembly, https://nakuruassembly.go.ke/about/
// These are address suggestions, not a delivery-zone boundary or fee schedule.
export const deliveryAreas = [
  "Nakuru town centre",
  "Biashara",
  "Flamingo",
  "Kivumbini",
  "Menengai",
  "Nakuru East",
  "Kaptembwa",
  "Shaabab",
  "London",
  "Kapkures",
  "Barut",
  "Rhoda",
  "Gilgil",
  "Mogotio",
] as const;

/** Staff set both in Settings. Until then no fee is shown. */
export type DeliveryRates = { baseFee: number | null; perKm: number | null };
/** Mogotio and Gilgil are both about 35 km away in a straight line. The database uses 40 too. */
export const MAX_DELIVERY_KM = 40;
const cafe = { latitude: -0.3136, longitude: 36.06441 };

/** Straight-line distance from the cafe, so road distance will usually be longer. */
export function distanceFromCafeKm(location: { latitude: number; longitude: number }) {
  const rad = (degrees: number) => (degrees * Math.PI) / 180;
  const a =
    Math.sin(rad(location.latitude - cafe.latitude) / 2) ** 2 +
    Math.cos(rad(cafe.latitude)) *
      Math.cos(rad(location.latitude)) *
      Math.sin(rad(location.longitude - cafe.longitude) / 2) ** 2;
  return 12742 * Math.asin(Math.sqrt(a));
}

/** An estimate for the page; the database works out the real fee the same way. */
export function deliveryFee(km: number, rates: DeliveryRates) {
  if (rates.baseFee === null || rates.perKm === null) return null;
  return Math.ceil((rates.baseFee + rates.perKm * km) / 10) * 10;
}

export type DeliveryDetails = {
  area: string;
  address: string;
  location: { latitude: number; longitude: number } | null;
};

export function deliveryLocationUrl(location: DeliveryDetails["location"]) {
  if (
    !location ||
    !Number.isFinite(location.latitude) ||
    !Number.isFinite(location.longitude) ||
    Math.abs(location.latitude) > 90 ||
    Math.abs(location.longitude) > 180
  )
    return "";
  return `https://www.google.com/maps?q=${location.latitude},${location.longitude}`;
}

export function deliveryDetailsError(details: DeliveryDetails) {
  if (details.location && deliveryLocationUrl(details.location)) {
    return distanceFromCafeKm(details.location) > MAX_DELIVERY_KM
      ? "That location is outside our delivery area. We deliver around Nakuru, as far as Mogotio and Gilgil."
      : "";
  }
  if (!details.area.trim()) return "Choose or type your delivery area, or share your location.";
  if (!details.address.trim())
    return "Add your building, street or nearby landmark, or share your location.";
  return "";
}

export function deliveryMessage(fulfilment: string, details: DeliveryDetails) {
  if (fulfilment !== "Delivery") return "Delivery address: N/A";
  const km =
    details.location && deliveryLocationUrl(details.location)
      ? distanceFromCafeKm(details.location)
      : null;
  return [
    `Delivery area: ${details.area.trim() || "See shared location"}`,
    `Delivery address: ${details.address.trim() || "See shared location"}`,
    ...(deliveryLocationUrl(details.location)
      ? [`Delivery location: ${deliveryLocationUrl(details.location)}`]
      : []),
    ...(km === null ? [] : [`Distance from cafe: about ${km.toFixed(1)} km (straight line)`]),
  ].join("\n");
}
