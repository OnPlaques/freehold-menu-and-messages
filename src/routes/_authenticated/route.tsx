import { createFileRoute, Outlet, redirect } from "@tanstack/react-router";
import { supabase } from "@/integrations/supabase/client";

// The session lives in the browser, so this gate runs there. The database checks every request again.
export const Route = createFileRoute("/_authenticated")({
  ssr: false,
  beforeLoad: async ({ location }) => {
    const { data, error } = await supabase.auth.getUser();
    if (error || !data.user) {
      throw redirect({ to: location.pathname.startsWith("/rider") ? "/rider-login" : "/auth" });
    }
    return { user: data.user };
  },
  component: () => <Outlet />,
});
