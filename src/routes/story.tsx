import { createFileRoute } from "@tanstack/react-router";
import { StoryPage } from "@/components/pages/story";
export const Route = createFileRoute("/story")({
  head: () => ({
    meta: [
      { title: "Our Story | Freehold Chicken Cafe" },
      {
        name: "description",
        content:
          "Family-run in Nakuru since 2001, beginning as Afraha Chicken and becoming Freehold Chicken Cafe in 2005. Discover our story.",
      },
      { property: "og:title", content: "Our Story | Freehold Chicken Cafe" },
      {
        property: "og:description",
        content:
          "Family-run in Nakuru since 2001, beginning as Afraha Chicken and becoming Freehold Chicken Cafe in 2005. Discover our story.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: StoryPage,
});
