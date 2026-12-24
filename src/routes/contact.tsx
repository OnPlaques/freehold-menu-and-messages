import { createFileRoute } from "@tanstack/react-router";
import { ContactPage } from "@/components/pages/contact";
export const Route = createFileRoute("/contact")({
  head: () => ({
    meta: [
      { title: "Visit & Contact | Freehold Chicken Cafe" },
      {
        name: "description",
        content: "Find Freehold’s exact location in Nakuru, contact details and directions.",
      },
      { property: "og:title", content: "Visit & Contact | Freehold Chicken Cafe" },
      {
        property: "og:description",
        content: "Find Freehold’s exact location in Nakuru, contact details and directions.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: ContactPage,
});
