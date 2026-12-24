import { createFileRoute } from "@tanstack/react-router";
import { BreakfastPage, photos } from "@/components/cafe";
export const Route = createFileRoute("/breakfast")({
  head: () => ({
    meta: [
      { title: "Breakfast & Drinks | Freehold Chicken Cafe" },
      {
        name: "description",
        content: "Discover breakfast, Kenyan tea, coffee and fresh juice at Freehold.",
      },
      { property: "og:title", content: "Breakfast & Drinks | Freehold Chicken Cafe" },
      {
        property: "og:description",
        content: "Discover breakfast, Kenyan tea, coffee and fresh juice at Freehold.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
      { property: "og:image", content: photos.breakfast },
      { name: "twitter:image", content: photos.breakfast },
    ],
  }),
  component: BreakfastPage,
});
