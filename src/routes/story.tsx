import { createFileRoute } from "@tanstack/react-router";
import { StoryPage, photos } from "@/components/cafe";
export const Route = createFileRoute("/story")({
  head: () => ({
    meta: [
      { title: "Our Story | Freehold Chicken Cafe" },
      {
        name: "description",
        content: "A warm, chicken-focused cafe in Nakuru. Discover the values behind Freehold.",
      },
      { property: "og:title", content: "Our Story | Freehold Chicken Cafe" },
      {
        property: "og:description",
        content: "A warm, chicken-focused cafe in Nakuru. Discover the values behind Freehold.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
      { property: "og:image", content: photos.mukimo },
      { name: "twitter:image", content: photos.mukimo },
    ],
  }),
  component: StoryPage,
});
