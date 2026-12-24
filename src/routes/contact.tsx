import { createFileRoute } from "@tanstack/react-router";
import { ContactPage } from "@/components/cafe";
export const Route = createFileRoute("/contact")({
  head: () => ({
    meta: [
      { title: "Visit & Contact | Freehold Chicken Cafe" },
      {
        name: "description",
        content: "Find contact information, opening hours and directions for Freehold in Nakuru.",
      },
      { property: "og:title", content: "Visit & Contact | Freehold Chicken Cafe" },
      {
        property: "og:description",
        content: "Find contact information, opening hours and directions for Freehold in Nakuru.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: ContactPage,
});
