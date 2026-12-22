import { createFileRoute } from "@tanstack/react-router";
import { z } from "zod/v4";

import { apiHandlers, apiPost } from "@/lib/api-route";
import { MAX_VIDEO_BYTES, VIDEO_BUCKET, VIDEO_MIME_TYPES } from "@/lib/api-schemas/loopcast";

const EXTENSIONS: Record<(typeof VIDEO_MIME_TYPES)[number], string> = {
  "video/mp4": "mp4",
  "video/quicktime": "mov",
  "video/webm": "webm",
};

export const Route = createFileRoute("/api/public/videos/upload")({
  server: {
    handlers: apiHandlers(
      // Hands the phone a one-time address in the caller's own private folder to send the file to.
      apiPost({
        name: "createVideoUpload",
        input: z.object({
          mimeType: z.enum(VIDEO_MIME_TYPES),
          sizeBytes: z.number().int().positive().max(MAX_VIDEO_BYTES),
        }),
        output: z.object({ uploadUrl: z.string(), storagePath: z.string() }),
        handler: async ({ input, supabase, userId }) => {
          const storagePath = `${userId}/${crypto.randomUUID()}.${EXTENSIONS[input.mimeType]}`;
          const { data, error } = await supabase.storage.from(VIDEO_BUCKET).createSignedUploadUrl(storagePath);
          if (error) throw error;
          return { uploadUrl: data.signedUrl, storagePath };
        },
      }),
    ),
  },
});
