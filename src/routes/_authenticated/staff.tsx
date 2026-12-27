import { createFileRoute } from "@tanstack/react-router";
import { StaffPage } from "@/components/pages/staff";

const tabs = ["requests", "orders", "tables", "menu", "riders", "lucky", "settings"] as const;

export const Route = createFileRoute("/_authenticated/staff")({
  validateSearch: (s: Record<string, unknown>): { tab?: (typeof tabs)[number] } => {
    const tab = tabs.find((t) => t === s["tab"]);
    return tab ? { tab } : {};
  },
  head: () => ({
    meta: [
      { title: "Staff | Freehold Chicken Cafe" },
      {
        name: "description",
        content: "Bookings, orders and menu for Freehold Chicken Cafe staff.",
      },
      { property: "og:title", content: "Staff | Freehold Chicken Cafe" },
      {
        property: "og:description",
        content: "Bookings, orders and menu for Freehold Chicken Cafe staff.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: StaffPage,
});
