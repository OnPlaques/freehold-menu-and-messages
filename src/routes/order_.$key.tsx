import { createFileRoute, Link, notFound, useRouter } from "@tanstack/react-router";
import { ContactAction } from "@/components/cafe";
import { OrderStatusPage } from "@/components/pages/order-status";
import { orderQuery } from "@/lib/shop-query";

const title = "Your Order | Freehold Chicken Cafe";
const description = "Your order and payment at Freehold Chicken Cafe.";

export const Route = createFileRoute("/order_/$key")({
  loader: async ({ context, params }) => {
    const order = await context.queryClient.fetchQuery(orderQuery(params.key));
    if (!order) throw notFound();
    return order;
  },
  head: () => ({
    meta: [
      { title },
      { name: "description", content: description },
      { property: "og:title", content: title },
      { property: "og:description", content: description },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
      { name: "robots", content: "noindex" },
      // The link opens this order, so never pass it on to other websites.
      { name: "referrer", content: "same-origin" },
    ],
  }),
  component: Page,
  errorComponent: OrderError,
  notFoundComponent: () => (
    <div className="container">
      <div className="booking booking-body">
        <h1>We cannot find that order</h1>
        <p>Check that you opened the full link, or call the cafe.</p>
        <Link to="/order" className="btn">
          Order food
        </Link>
      </div>
    </div>
  ),
});
function Page() {
  return <OrderStatusPage orderKey={Route.useParams().key} initial={Route.useLoaderData()} />;
}
function OrderError() {
  const router = useRouter();
  return (
    <div className="container">
      <div className="booking booking-body">
        <h1>Your order did not load</h1>
        <p>It is still saved. Please try again, or call the cafe.</p>
        <div className="booking-actions">
          <button className="btn" onClick={() => router.invalidate()}>
            Try again
          </button>
          <ContactAction kind="call" className="btn btn-outline">
            Call the cafe
          </ContactAction>
        </div>
      </div>
    </div>
  );
}
