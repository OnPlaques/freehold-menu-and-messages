import { createFileRoute } from "@tanstack/react-router";
import { loadShop } from "@/lib/shop-query";
import { MenuPage } from "@/components/pages/menu";
export const Route = createFileRoute("/menu")({
  validateSearch: (s: Record<string, unknown>): { category?: string } =>
    typeof s["category"] === "string" ? { category: s["category"] } : {},
  loader: ({ context }) => loadShop(context.queryClient),
  head: () => ({
    meta: [
      { title: "Our Menu | Freehold Chicken Cafe" },
      {
        name: "description",
        content:
          "Explore Freehold’s chicken dishes, snacks and drinks, with visible prices in Kenyan shillings.",
      },
      { property: "og:title", content: "Our Menu | Freehold Chicken Cafe" },
      {
        property: "og:description",
        content:
          "Explore Freehold’s chicken dishes, snacks and drinks, with visible prices in Kenyan shillings.",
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
    <MenuPage
      menu={Route.useLoaderData()?.menu}
      category={category && allowed.includes(category) ? category : "All"}
    />
  );
}
