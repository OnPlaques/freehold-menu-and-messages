import { createFileRoute } from "@tanstack/react-router";
import { loadShop } from "@/lib/shop-query";
import { BreakfastPage } from "@/components/pages/dishes";
export const Route = createFileRoute("/breakfast")({
  loader: ({ context }) => loadShop(context.queryClient),
  head: () => ({
    meta: [
      { title: "Snacks & Drinks | Freehold Chicken Cafe" },
      {
        name: "description",
        content: "Discover tea, kahawa, chocolate, cold drinks and light snacks at Freehold.",
      },
      { property: "og:title", content: "Snacks & Drinks | Freehold Chicken Cafe" },
      {
        property: "og:description",
        content: "Discover tea, kahawa, chocolate, cold drinks and light snacks at Freehold.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Page,
});
function Page() {
  return <BreakfastPage menu={Route.useLoaderData()?.menu} />;
}
