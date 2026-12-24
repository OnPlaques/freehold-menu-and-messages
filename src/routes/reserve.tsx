import { createFileRoute } from "@tanstack/react-router";
import { ReservationPage } from "@/components/pages/enquiries";
export const Route = createFileRoute("/reserve")({
  head: () => ({
    meta: [
      { title: "Reserve a Table | Freehold Chicken Cafe" },
      {
        name: "description",
        content: "Request a table at Freehold Chicken Cafe in Nakuru. Confirmation required.",
      },
      { property: "og:title", content: "Reserve a Table | Freehold Chicken Cafe" },
      {
        property: "og:description",
        content: "Request a table at Freehold Chicken Cafe in Nakuru. Confirmation required.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: ReservationPage,
});
