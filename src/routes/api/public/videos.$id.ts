import { createFileRoute } from "@tanstack/react-router";
import { z } from "zod/v4";

import { apiDelete, apiError, apiHandlers } from "@/lib/api-route";
import { VIDEO_BUCKET } from "@/lib/api-schemas/loopcast";

export const Route = createFileRoute("/api/public/videos/$id")({
  server: {
    handlers: apiHandlers(
      apiDelete({
        name: "deleteVideo",
        input: z.object({ id: z.uuid() }),
        output: z.object({ ok: z.literal(true) }),
        handler: async ({ input, supabase }) => {
          const { data: row, error: readError } = await supabase
            .from("loopcast_videos")
            .select("storage_path")
            .eq("id", input.id)
            .maybeSingle();
          if (readError) throw readError;
          if (!row) throw apiError(404, "Video not found");
          const { error: fileError } = await supabase.storage.from(VIDEO_BUCKET).remove([row.storage_path]);
          if (fileError) throw fileError;
          const { error } = await supabase.from("loopcast_videos").delete().eq("id", input.id);
          if (error) throw error;
          return { ok: true as const };
        },
      }),
    ),
  },
});
