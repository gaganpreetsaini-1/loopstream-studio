import { createFileRoute } from "@tanstack/react-router";

import { apiError, apiGet, apiHandlers, apiPut } from "@/lib/api-route";
import { StreamSetup } from "@/lib/api-schemas/loopcast";

export const Route = createFileRoute("/api/public/stream-setup")({
  server: {
    handlers: apiHandlers(
      apiGet({
        name: "getStreamSetup",
        output: StreamSetup,
        handler: async ({ supabase }) => {
          const { data, error } = await supabase
            .from("loopcast_stream_setups")
            .select("video_id, destination_id")
            .maybeSingle();
          if (error) throw error;
          return { videoId: data?.video_id ?? null, destinationId: data?.destination_id ?? null };
        },
      }),
      apiPut({
        name: "saveStreamSetup",
        input: StreamSetup,
        output: StreamSetup,
        handler: async ({ input, supabase, userId }) => {
          // Row-level security hides other accounts' rows, so a missing row is also "not yours".
          if (input.videoId) {
            const { data, error } = await supabase
              .from("loopcast_videos")
              .select("id")
              .eq("id", input.videoId)
              .maybeSingle();
            if (error) throw error;
            if (!data) throw apiError(404, "Video not found");
          }
          if (input.destinationId) {
            const { data, error } = await supabase
              .from("loopcast_destinations")
              .select("id")
              .eq("id", input.destinationId)
              .maybeSingle();
            if (error) throw error;
            if (!data) throw apiError(404, "Destination not found");
          }
          const { data, error } = await supabase
            .from("loopcast_stream_setups")
            .upsert(
              {
                user_id: userId,
                video_id: input.videoId,
                destination_id: input.destinationId,
                updated_at: new Date().toISOString(),
              },
              { onConflict: "user_id" },
            )
            .select("video_id, destination_id")
            .single();
          if (error) throw error;
          return { videoId: data.video_id, destinationId: data.destination_id };
        },
      }),
    ),
  },
});
