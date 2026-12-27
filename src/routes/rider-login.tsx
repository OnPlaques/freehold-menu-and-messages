import { createFileRoute, redirect } from "@tanstack/react-router";
import { LoginPage } from "@/components/pages/staff-login";
import { supabase } from "@/integrations/supabase/client";

const description = "Rider login for Freehold Chicken Cafe deliveries.";

export const Route = createFileRoute("/rider-login")({
  ssr: false,
  beforeLoad: async () => {
    const { data } = await supabase.auth.getUser();
    if (data.user) throw redirect({ to: "/rider" });
  },
  head: () => ({
    meta: [
      { title: "Rider login | Freehold Chicken Cafe" },
      { name: "description", content: description },
      { property: "og:title", content: "Rider login | Freehold Chicken Cafe" },
      { property: "og:description", content: description },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: () => <LoginPage role="rider" />,
});
