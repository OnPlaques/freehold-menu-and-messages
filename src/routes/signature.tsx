import { createFileRoute } from "@tanstack/react-router";
import { SignaturePage, photos } from "@/components/cafe";
export const Route = createFileRoute("/signature")({
  head: () => ({
    meta: [
      { title: "Signature Chicken | Freehold Chicken Cafe" },
      {
        name: "description",
        content:
          "Explore Freehold’s kuku dishes, including quarter and half chicken and plates served with ugali.",
      },
      { property: "og:title", content: "Signature Chicken | Freehold Chicken Cafe" },
      {
        property: "og:description",
        content:
          "Explore Freehold’s kuku dishes, including quarter and half chicken and plates served with ugali.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
      { property: "og:image", content: photos.roast },
      { name: "twitter:image", content: photos.roast },
    ],
  }),
  component: SignaturePage,
});
