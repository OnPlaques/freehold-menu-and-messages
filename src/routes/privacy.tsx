import { createFileRoute } from "@tanstack/react-router";
import { PrivacyPage } from "@/components/pages/privacy";
export const Route = createFileRoute("/privacy")({
  head: () => ({
    meta: [
      { title: "Privacy Notice | Freehold Chicken Cafe" },
      {
        name: "description",
        content: "Owner-review draft privacy notice for Freehold Chicken Cafe.",
      },
      { property: "og:title", content: "Privacy Notice | Freehold Chicken Cafe" },
      {
        property: "og:description",
        content: "Owner-review draft privacy notice for Freehold Chicken Cafe.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
      { name: "robots", content: "noindex,follow" },
    ],
  }),
  component: PrivacyPage,
});
