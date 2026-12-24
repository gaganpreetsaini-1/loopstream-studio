import { describe, expect, it } from "vitest";

import { Destination, RtmpUrl, toDestination } from "@/lib/api-schemas/loopcast";

describe("LoopCast destinations", () => {
  it("never returns the saved stream key", () => {
    const out = Destination.parse(
      toDestination({
        id: "7b1f6c1e-6a52-4c58-9d6b-0f3f5d0b8a11",
        platform: "youtube",
        label: "My channel",
        server_url: "rtmp://a.rtmp.youtube.com/live2",
        stream_key: "abcd-efgh-ijkl",
        created_at: "2026-12-22T01:00:00+00:00",
      }),
    );
    expect(out.hasStreamKey).toBe(true);
    expect(JSON.stringify(out)).not.toContain("abcd-efgh-ijkl");
  });

  it("accepts only rtmp and rtmps server addresses", () => {
    expect(RtmpUrl.safeParse("rtmp://a.rtmp.youtube.com/live2").success).toBe(true);
    expect(RtmpUrl.safeParse("rtmps://live.example.com:443/app").success).toBe(true);
    expect(RtmpUrl.safeParse("https://youtube.com").success).toBe(false);
  });
});
