import { createFileRoute } from "@tanstack/react-router";
import { loadShop } from "@/lib/shop-query";
import { SignaturePage } from "@/components/pages/dishes";
export const Route = createFileRoute("/signature")({
  loader: ({ context }) => loadShop(context.queryClient),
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
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: Page,
});
function Page() {
  return <SignaturePage menu={Route.useLoaderData()?.menu} />;
}
