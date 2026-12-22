import { z } from "zod/v4";

export const VIDEO_BUCKET = "loopcast-videos";
export const MAX_VIDEO_BYTES = 1024 * 1024 * 1024;
export const VIDEO_MIME_TYPES = ["video/mp4", "video/quicktime", "video/webm"] as const;
export const YOUTUBE_RTMP_URL = "rtmp://a.rtmp.youtube.com/live2";

export const Video = z.object({
  id: z.uuid(),
  title: z.string(),
  sizeBytes: z.number(),
  durationSeconds: z.number().nullable(),
  createdAt: z.iso.datetime({ offset: true }),
});

export interface VideoRow {
  id: string;
  title: string;
  size_bytes: number;
  duration_seconds: number | null;
  created_at: string;
}

export const toVideo = (row: VideoRow) => ({
  id: row.id,
  title: row.title,
  sizeBytes: Number(row.size_bytes),
  durationSeconds: row.duration_seconds,
  createdAt: new Date(row.created_at).toISOString(),
});

export const DestinationPlatform = z.enum(["youtube", "custom"]);

// The stream key is write-only: no operation ever returns it.
export const Destination = z.object({
  id: z.uuid(),
  platform: DestinationPlatform,
  label: z.string(),
  serverUrl: z.string(),
  hasStreamKey: z.boolean(),
  createdAt: z.iso.datetime({ offset: true }),
});

export interface DestinationRow {
  id: string;
  platform: string;
  label: string;
  server_url: string;
  stream_key: string;
  created_at: string;
}

export const toDestination = (row: DestinationRow) => ({
  id: row.id,
  platform: row.platform === "youtube" ? ("youtube" as const) : ("custom" as const),
  label: row.label,
  serverUrl: row.server_url,
  hasStreamKey: row.stream_key.length > 0,
  createdAt: new Date(row.created_at).toISOString(),
});

export const RtmpUrl = z
  .string()
  .trim()
  .max(500)
  .regex(/^rtmps?:\/\/[^\s/]+(\/\S*)?$/i, "Server address must start with rtmp:// or rtmps://");

export const StreamKey = z.string().trim().min(4).max(500);
export const DestinationLabel = z.string().trim().min(1).max(60);

export const StreamSetup = z.object({
  videoId: z.uuid().nullable(),
  destinationId: z.uuid().nullable(),
});
