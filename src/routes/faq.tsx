import { createFileRoute } from "@tanstack/react-router";
import { FaqPage } from "@/components/pages/faq";
export const Route = createFileRoute("/faq")({
  head: () => ({
    meta: [
      { title: "Frequently Asked Questions | Freehold Chicken Cafe" },
      {
        name: "description",
        content: "Answers about ordering, delivery, reservations, payments and allergens.",
      },
      { property: "og:title", content: "Frequently Asked Questions | Freehold Chicken Cafe" },
      {
        property: "og:description",
        content: "Answers about ordering, delivery, reservations, payments and allergens.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: FaqPage,
});
