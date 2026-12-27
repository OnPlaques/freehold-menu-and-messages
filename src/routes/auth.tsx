import { createFileRoute, redirect } from "@tanstack/react-router";
import { StaffLoginPage } from "@/components/pages/staff-login";
import { supabase } from "@/integrations/supabase/client";

const description = "Staff login for Freehold Chicken Cafe table bookings.";

export const Route = createFileRoute("/auth")({
  ssr: false,
  beforeLoad: async () => {
    const { data } = await supabase.auth.getUser();
    if (data.user) throw redirect({ to: "/staff" });
  },
  head: () => ({
    meta: [
      { title: "Staff login | Freehold Chicken Cafe" },
      { name: "description", content: description },
      { property: "og:title", content: "Staff login | Freehold Chicken Cafe" },
      { property: "og:description", content: description },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: StaffLoginPage,
});
