import { createFileRoute } from "@tanstack/react-router";
import { z } from "zod/v4";

import { apiGet, apiHandlers, apiPost } from "@/lib/api-route";
import {
  Destination,
  DestinationLabel,
  DestinationPlatform,
  RtmpUrl,
  StreamKey,
  toDestination,
} from "@/lib/api-schemas/loopcast";

const COLUMNS = "id, platform, label, server_url, stream_key, created_at";

export const Route = createFileRoute("/api/public/destinations")({
  server: {
    handlers: apiHandlers(
      apiGet({
        name: "listDestinations",
        output: z.object({ destinations: z.array(Destination) }),
        handler: async ({ supabase }) => {
          const { data, error } = await supabase
            .from("loopcast_destinations")
            .select(COLUMNS)
            .order("created_at", { ascending: false })
            .order("id")
            .limit(100);
          if (error) throw error;
          return { destinations: data.map(toDestination) };
        },
      }),
      apiPost({
        name: "createDestination",
        input: z.object({
          platform: DestinationPlatform,
          label: DestinationLabel,
          serverUrl: RtmpUrl,
          streamKey: StreamKey,
        }),
        output: Destination,
        handler: async ({ input, supabase, userId }) => {
          const { data, error } = await supabase
            .from("loopcast_destinations")
            .insert({
              user_id: userId,
              platform: input.platform,
              label: input.label,
              server_url: input.serverUrl,
              stream_key: input.streamKey,
            })
            .select(COLUMNS)
            .single();
          if (error) throw error;
          return toDestination(data);
        },
      }),
    ),
  },
});
