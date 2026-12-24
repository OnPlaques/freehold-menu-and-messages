import { createFileRoute } from "@tanstack/react-router";
import { BreakfastPage } from "@/components/pages/dishes";
export const Route = createFileRoute("/breakfast")({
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
  component: BreakfastPage,
});
