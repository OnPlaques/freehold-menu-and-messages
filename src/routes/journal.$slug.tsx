import { createFileRoute, notFound, Link } from "@tanstack/react-router";
import { ArticlePage } from "@/components/pages/journal";
import { articles } from "../../content/business";
export const Route = createFileRoute("/journal/$slug")({
  loader: ({ params }) => {
    const article = articles.find((a) => a.slug === params.slug);
    if (!article) throw notFound();
    return article;
  },
  head: ({ loaderData }) => ({
    meta: [
      { title: `${loaderData?.title ?? "Journal"} | Freehold Chicken Cafe` },
      { name: "description", content: loaderData?.intro ?? "Sample journal draft." },
      { property: "og:title", content: loaderData?.title ?? "Journal" },
      { property: "og:description", content: loaderData?.intro ?? "Sample journal draft." },
      { property: "og:type", content: "article" },
      { name: "twitter:card", content: "summary_large_image" },
      { name: "robots", content: "noindex,follow" },
    ],
  }),
  component: Page,
  notFoundComponent: () => (
    <div className="container section">
      <h1>That story is not on the table.</h1>
      <Link to="/journal">Return to the journal</Link>
    </div>
  ),
  errorComponent: () => (
    <div className="container section">
      <h1>This story could not load.</h1>
    </div>
  ),
});
function Page() {
  const article = Route.useLoaderData();
  return <ArticlePage article={article} />;
}
