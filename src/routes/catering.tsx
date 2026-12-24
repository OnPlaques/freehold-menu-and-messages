import { createFileRoute } from "@tanstack/react-router";
import { GatheringsPage } from "@/components/pages/enquiries";
export const Route = createFileRoute("/catering")({
  head: () => ({
    meta: [
      { title: "Catering | Freehold Chicken Cafe" },
      {
        name: "description",
        content: "Enquire about catering at Freehold Chicken Cafe in Nakuru.",
      },
      { property: "og:title", content: "Catering | Freehold Chicken Cafe" },
      { property: "og:description", content: "Good food for your next gathering." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Page,
});
function Page() {
  return <GatheringsPage kind="catering" />;
}
