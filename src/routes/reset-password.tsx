import { createFileRoute } from "@tanstack/react-router";
import { ResetPasswordPage } from "@/components/pages/staff-login";

const description = "Choose a new staff password for Freehold Chicken Cafe.";

export const Route = createFileRoute("/reset-password")({
  ssr: false,
  head: () => ({
    meta: [
      { title: "New password | Freehold Chicken Cafe" },
      { name: "description", content: description },
      { property: "og:title", content: "New password | Freehold Chicken Cafe" },
      { property: "og:description", content: description },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: ResetPasswordPage,
});
