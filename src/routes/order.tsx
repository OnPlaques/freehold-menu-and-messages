import { createFileRoute } from "@tanstack/react-router";
import { OrderPage } from "@/components/cafe";
export const Route = createFileRoute("/order")({
  validateSearch: (s: Record<string, unknown>): { category?: string } =>
    typeof s["category"] === "string" ? { category: s["category"] } : {},
  head: () => ({
    meta: [
      { title: "Order Online | Freehold Chicken Cafe" },
      {
        name: "description",
        content:
          "Order Online at Freehold Chicken Cafe in Nakuru. Prices and business details awaiting confirmation.",
      },
      { property: "og:title", content: "Order Online | Freehold Chicken Cafe" },
      {
        property: "og:description",
        content:
          "Order Online at Freehold Chicken Cafe in Nakuru. Prices and business details awaiting confirmation.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Page,
});
function Page() {
  const { category } = Route.useSearch();
  const allowed = ["All", "Chicken", "Meals", "Sides", "Breakfast", "Drinks"];
  return <OrderPage category={category && allowed.includes(category) ? category : "All"} />;
}
