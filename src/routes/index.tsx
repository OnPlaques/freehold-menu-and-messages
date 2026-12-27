import { createFileRoute } from "@tanstack/react-router";
import { loadShop } from "@/lib/shop-query";
import { Home } from "@/components/pages/home";
export const Route = createFileRoute("/")({
  loader: ({ context }) => loadShop(context.queryClient),
  head: () => ({
    meta: [
      { title: "Freehold Chicken Cafe | Good chicken, quietly done well." },
      {
        name: "description",
        content:
          "Discover Freehold Chicken Cafe in Nakuru, Kenya. Explore chicken dishes, plan your meal or request a table.",
      },
      { property: "og:title", content: "Freehold Chicken Cafe | Nakuru" },
      {
        property: "og:description",
        content: "Good chicken, quietly done well. A warm welcome in Nakuru.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
    scripts: [
      {
        type: "application/ld+json",
        children: JSON.stringify({
          "@context": "https://schema.org",
          "@type": "Restaurant",
          name: "Freehold Chicken Cafe",
          description: "A chicken-focused cafe and eatery in Nakuru, Kenya.",
          servesCuisine: ["Chicken", "Kenyan"],
          address: { "@type": "PostalAddress", addressLocality: "Nakuru", addressCountry: "KE" },
        }),
      },
    ],
  }),
  component: Page,
});
function Page() {
  return <Home menu={Route.useLoaderData()?.menu} />;
}
