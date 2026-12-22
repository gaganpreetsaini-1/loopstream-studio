import { createFileRoute } from "@tanstack/react-router";
import { z } from "zod/v4";

import { apiDelete, apiHandlers } from "@/lib/api-route";
import { VIDEO_BUCKET } from "@/lib/api-schemas/loopcast";

export const Route = createFileRoute("/api/public/account")({
  server: {
    handlers: apiHandlers(
      // Removes the caller's own videos, destinations, stream setup and sign-in. Cannot be undone.
      apiDelete({
        name: "deleteAccount",
        output: z.object({ ok: z.literal(true) }),
        handler: async ({ supabase, userId }) => {
          const { data: videos, error: readError } = await supabase.from("loopcast_videos").select("storage_path");
          if (readError) throw readError;
          const paths = videos.map((v) => v.storage_path);
          if (paths.length > 0) {
            const { error } = await supabase.storage.from(VIDEO_BUCKET).remove(paths);
            if (error) throw error;
          }
          const setups = await supabase.from("loopcast_stream_setups").delete().eq("user_id", userId);
          if (setups.error) throw setups.error;
          const destinations = await supabase.from("loopcast_destinations").delete().eq("user_id", userId);
          if (destinations.error) throw destinations.error;
          const removed = await supabase.from("loopcast_videos").delete().eq("user_id", userId);
          if (removed.error) throw removed.error;
          // The one privileged step, scoped to the verified caller.
          const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
          const { error } = await supabaseAdmin.auth.admin.deleteUser(userId);
          if (error) throw error;
          return { ok: true as const };
        },
      }),
    ),
  },
});
