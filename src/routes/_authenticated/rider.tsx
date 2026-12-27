import { createFileRoute } from "@tanstack/react-router";
import { RiderPage } from "@/components/pages/rider";

const title = "My deliveries | Freehold Chicken Cafe";
const description = "Deliveries for Freehold Chicken Cafe riders.";

export const Route = createFileRoute("/_authenticated/rider")({
  head: () => ({
    meta: [
      { title },
      { name: "description", content: description },
      { property: "og:title", content: title },
      { property: "og:description", content: description },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: RiderPage,
});
