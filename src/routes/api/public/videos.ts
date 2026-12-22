import { createFileRoute } from "@tanstack/react-router";
import { z } from "zod/v4";

import { apiError, apiGet, apiHandlers, apiPost } from "@/lib/api-route";
import { MAX_VIDEO_BYTES, VIDEO_BUCKET, VIDEO_MIME_TYPES, Video, toVideo } from "@/lib/api-schemas/loopcast";

export const Route = createFileRoute("/api/public/videos")({
  server: {
    handlers: apiHandlers(
      apiGet({
        name: "listVideos",
        output: z.object({ videos: z.array(Video) }),
        handler: async ({ supabase }) => {
          const { data, error } = await supabase
            .from("loopcast_videos")
            .select("id, title, size_bytes, duration_seconds, created_at")
            .order("created_at", { ascending: false })
            .order("id")
            .limit(200);
          if (error) throw error;
          return { videos: data.map(toVideo) };
        },
      }),
      // Records a file the phone has already sent to the address from createVideoUpload.
      apiPost({
        name: "createVideo",
        input: z.object({
          title: z.string().trim().min(1).max(120),
          storagePath: z.string().min(1).max(300),
          mimeType: z.enum(VIDEO_MIME_TYPES),
          durationSeconds: z.number().int().min(0).max(86400).nullable(),
        }),
        output: Video,
        handler: async ({ input, supabase, userId }) => {
          const [folder, fileName, ...rest] = input.storagePath.split("/");
          if (folder !== userId || !fileName || rest.length > 0) throw apiError(403, "Not your upload");
          const { data: files, error: listError } = await supabase.storage
            .from(VIDEO_BUCKET)
            .list(userId, { search: fileName, limit: 5 });
          if (listError) throw listError;
          const file = files.find((f) => f.name === fileName);
          if (!file) throw apiError(404, "The video file has not finished uploading");
          const size = Number((file.metadata as { size?: number } | null)?.size ?? 0);
          if (size <= 0 || size > MAX_VIDEO_BYTES) throw apiError(400, "The video file is empty or too large");
          const { data, error } = await supabase
            .from("loopcast_videos")
            .insert({
              user_id: userId,
              title: input.title,
              storage_path: input.storagePath,
              mime_type: input.mimeType,
              size_bytes: size,
              duration_seconds: input.durationSeconds,
            })
            .select("id, title, size_bytes, duration_seconds, created_at")
            .single();
          if (error) throw error;
          return toVideo(data);
        },
      }),
    ),
  },
});
