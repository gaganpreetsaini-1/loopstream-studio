import { createFileRoute } from "@tanstack/react-router";
import { z } from "zod/v4";

import { apiDelete, apiError, apiHandlers, apiPatch, withoutUndefined } from "@/lib/api-route";
import { Destination, DestinationLabel, RtmpUrl, StreamKey, toDestination } from "@/lib/api-schemas/loopcast";

export const Route = createFileRoute("/api/public/destinations/$id")({
  server: {
    handlers: apiHandlers(
      apiPatch({
        name: "updateDestination",
        input: z.object({
          id: z.uuid(),
          label: DestinationLabel.optional(),
          serverUrl: RtmpUrl.optional(),
          // Left out, the saved key stays as it is.
          streamKey: StreamKey.optional(),
        }),
        output: Destination,
        handler: async ({ input, supabase }) => {
          const changes = withoutUndefined({
            label: input.label,
            server_url: input.serverUrl,
            stream_key: input.streamKey,
          });
          const query = supabase.from("loopcast_destinations");
          const { data, error } =
            Object.keys(changes).length > 0
              ? await query
                  .update(changes)
                  .eq("id", input.id)
                  .select("id, platform, label, server_url, stream_key, created_at")
                  .maybeSingle()
              : await query
                  .select("id, platform, label, server_url, stream_key, created_at")
                  .eq("id", input.id)
                  .maybeSingle();
          if (error) throw error;
          if (!data) throw apiError(404, "Destination not found");
          return toDestination(data);
        },
      }),
      apiDelete({
        name: "deleteDestination",
        input: z.object({ id: z.uuid() }),
        output: z.object({ ok: z.literal(true) }),
        handler: async ({ input, supabase }) => {
          const { data, error } = await supabase
            .from("loopcast_destinations")
            .delete()
            .eq("id", input.id)
            .select("id")
            .maybeSingle();
          if (error) throw error;
          if (!data) throw apiError(404, "Destination not found");
          return { ok: true as const };
        },
      }),
    ),
  },
});
