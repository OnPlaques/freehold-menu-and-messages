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
] as const;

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
  if (deliveryLocationUrl(details.location)) return "";
  if (!details.area.trim())
    return "Choose or type your delivery area within Nakuru town, or share your location.";
  if (!details.address.trim())
    return "Add your building, street or nearby landmark, or share your location.";
  return "";
}

export function deliveryMessage(fulfilment: string, details: DeliveryDetails) {
  if (fulfilment !== "Delivery") return "Delivery address: N/A";
  return [
    `Delivery area: ${details.area.trim() || "See shared location"}`,
    `Delivery address: ${details.address.trim() || "See shared location"}`,
    ...(deliveryLocationUrl(details.location)
      ? [`Delivery location: ${deliveryLocationUrl(details.location)}`]
      : []),
  ].join("\n");
}
