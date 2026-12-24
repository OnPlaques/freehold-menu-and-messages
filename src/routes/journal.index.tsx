import { createFileRoute } from "@tanstack/react-router";
import { JournalPage } from "@/components/pages/journal";
export const Route = createFileRoute("/journal/")({
  head: () => ({
    meta: [
      { title: "Journal | Freehold Chicken Cafe" },
      {
        name: "description",
        content: "Sample editorial drafts about food, mornings and good company.",
      },
      { property: "og:title", content: "Journal | Freehold Chicken Cafe" },
      {
        property: "og:description",
        content: "Sample editorial drafts about food, mornings and good company.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
      { name: "robots", content: "noindex,follow" },
    ],
  }),
  component: JournalPage,
});
