import { createFileRoute } from "@tanstack/react-router";
import { StaffPage } from "@/components/pages/staff";

export const Route = createFileRoute("/_authenticated/staff")({
  validateSearch: (s: Record<string, unknown>): { tab?: "requests" | "tables" } => {
    const tab = s["tab"];
    return tab === "requests" || tab === "tables" ? { tab } : {};
  },
  head: () => ({
    meta: [
      { title: "Staff bookings | Freehold Chicken Cafe" },
      { name: "description", content: "Table bookings for Freehold Chicken Cafe staff." },
      { property: "og:title", content: "Staff bookings | Freehold Chicken Cafe" },
      { property: "og:description", content: "Table bookings for Freehold Chicken Cafe staff." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: StaffPage,
});
