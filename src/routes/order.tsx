import { createFileRoute } from "@tanstack/react-router";
import { loadShop } from "@/lib/shop-query";
import { OrderPage } from "@/components/pages/order";
export const Route = createFileRoute("/order")({
  validateSearch: (s: Record<string, unknown>): { category?: string } =>
    typeof s["category"] === "string" ? { category: s["category"] } : {},
  loader: ({ context }) => loadShop(context.queryClient),
  head: () => ({
    meta: [
      { title: "Order Online | Freehold Chicken Cafe" },
      {
        name: "description",
        content:
          "Build your plate from Freehold’s chicken dishes, snacks and drinks for takeaway or delivery around Nakuru.",
      },
      { property: "og:title", content: "Order Online | Freehold Chicken Cafe" },
      {
        property: "og:description",
        content:
          "Build your plate from Freehold’s chicken dishes, snacks and drinks for takeaway or delivery around Nakuru.",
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
  return (
    <OrderPage
      shop={Route.useLoaderData()}
      category={category && allowed.includes(category) ? category : "All"}
    />
  );
}
