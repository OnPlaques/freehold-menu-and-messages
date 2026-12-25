import { createFileRoute } from "@tanstack/react-router";
import { OrderPage } from "@/components/pages/order";
export const Route = createFileRoute("/order")({
  validateSearch: (s: Record<string, unknown>): { category?: string } =>
    typeof s["category"] === "string" ? { category: s["category"] } : {},
  head: () => ({
    meta: [
      { title: "Order Online | Freehold Chicken Cafe" },
      {
        name: "description",
        content:
          "Build your plate from Freehold’s chicken dishes, snacks and drinks, then send your order request on WhatsApp.",
      },
      { property: "og:title", content: "Order Online | Freehold Chicken Cafe" },
      {
        property: "og:description",
        content:
          "Build your plate from Freehold’s chicken dishes, snacks and drinks, then send your order request on WhatsApp.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Page,
});
function Page() {
  const { category } = Route.useSearch();
  const allowed = ["All", "Chicken", "Snacks", "Drinks"];
  return <OrderPage category={category && allowed.includes(category) ? category : "All"} />;
}
