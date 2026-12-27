import { createFileRoute } from "@tanstack/react-router";
import { MENU_PHOTOS } from "@/lib/menu-photo";

// Dish photos are public. Only this bucket is reachable, and only by an exact file name.
export const Route = createFileRoute("/api/public/menu-photo/$file")({
  server: {
    handlers: {
      GET: async ({ params }) => {
        if (!/^[0-9a-f-]{36}\.jpg$/.test(params.file)) {
          return new Response("Not found", { status: 404 });
        }
        const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
        const { data, error } = await supabaseAdmin.storage.from(MENU_PHOTOS).download(params.file);
        if (error) return new Response("Not found", { status: 404 });
        return new Response(data.stream(), {
          headers: {
            "content-type": "image/jpeg",
            "cache-control": "public, max-age=31536000, immutable",
            "x-content-type-options": "nosniff",
          },
        });
      },
    },
  },
});
