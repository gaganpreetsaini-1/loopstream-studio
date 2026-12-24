import * as ImagePicker from "expo-image-picker";
import { router } from "expo-router";
import { SymbolView } from "expo-symbols";
import { useState } from "react";
import { FlatList, Pressable, View } from "react-native";

import { Notice, RowsSkeleton, ScreenTitle, Separator } from "@/components/studio-parts";
import { Button } from "@/components/ui/Button";
import { Text } from "@/components/ui/Text";
import { useToast } from "@/components/ui/Toast";
import { createVideo, createVideoUpload, deleteVideo, listVideos, type ListVideosOutput } from "@/lib/api.gen";
import { formatSize, videoDetail } from "@/lib/format";
import { readable } from "@/lib/layout";
import { useSession } from "@/lib/supabase-auth";
import { symbolProps } from "@/lib/symbols";
import { useTabPadding } from "@/lib/tab-padding";
import { useThemeColors } from "@/lib/theme";
import { prepareUpload } from "@/lib/upload";
import { useLoad } from "@/lib/use-load";

type Video = ListVideosOutput["videos"][number];
const MIME_TYPES = ["video/mp4", "video/quicktime", "video/webm"] as const;
type MimeType = (typeof MIME_TYPES)[number];
const MAX_BYTES = 1024 * 1024 * 1024;

function isAllowed(mime: string | undefined): mime is MimeType {
  return MIME_TYPES.some((m) => m === mime);
}

export default function LibraryScreen() {
  const c = useThemeColors();
  const pad = useTabPadding();
  const toast = useToast();
  const { session, loading: sessionLoading } = useSession();
  const signedIn = session !== null;
  const { data, failed, loading, reload, setData } = useLoad(async () => (await listVideos()).videos, signedIn);
  const [upload, setUpload] = useState<{ title: string; fraction: number } | null>(null);
  const [confirming, setConfirming] = useState<string | null>(null);

  async function addVideo() {
    const picked = await ImagePicker.launchImageLibraryAsync({ mediaTypes: ["videos"] });
    const asset = picked.canceled ? undefined : picked.assets[0];
    if (!asset) return;
    if (!isAllowed(asset.mimeType)) {
      toast.show({ message: "Use an MP4, MOV or WebM video" });
      return;
    }
    const mimeType = asset.mimeType;
    const title = (asset.fileName ?? "").replace(/\.[^.]+$/, "").trim().slice(0, 120) || "Untitled video";
    setUpload({ title, fraction: 0 });
    try {
      const file = await prepareUpload(asset.uri, asset.fileSize);
      if (file.sizeBytes <= 0 || file.sizeBytes > MAX_BYTES) {
        toast.show({ message: `Videos can be up to 1 GB (this one is ${formatSize(file.sizeBytes)})` });
        return;
      }
      const target = await createVideoUpload({ mimeType, sizeBytes: file.sizeBytes });
      await file.send(target.uploadUrl, mimeType, (fraction) => setUpload({ title, fraction }));
      const video = await createVideo({
        title,
        storagePath: target.storagePath,
        mimeType,
        durationSeconds: asset.duration ? Math.round(asset.duration / 1000) : null,
      });
      setData((videos) => [video, ...videos]);
      toast.show({ message: "Video added" });
    } catch {
      toast.show({ message: "Upload didn't finish. Try again." });
    } finally {
      setUpload(null);
    }
  }

  function remove(video: Video) {
    setConfirming(null);
    setData((videos) => videos.filter((v) => v.id !== video.id));
    deleteVideo({ id: video.id }).then(
      () => toast.show({ message: "Video deleted" }),
      () => {
        toast.show({ message: "Couldn't delete the video" });
        void reload();
      },
    );
  }

  const header = (
    <View>
      <ScreenTitle>Library</ScreenTitle>
      {signedIn ? (
        <View className="px-margin pb-item">
          {upload ? (
            <View accessibilityLiveRegion="polite" className="gap-stack rounded-card bg-card p-inset">
              <Text className="font-medium">Uploading {upload.title}</Text>
              <View className="h-[6px] overflow-hidden rounded-full bg-muted">
                <View className="h-[6px] rounded-full bg-primary" style={{ width: `${Math.round(upload.fraction * 100)}%` }} />
              </View>
              <Text variant="caption">Keep LoopCast open until this finishes.</Text>
            </View>
          ) : (
            <Button className="min-h-[52px]" onPress={() => void addVideo()}>
              Add video
            </Button>
          )}
        </View>
      ) : null}
      {sessionLoading || (signedIn && loading) ? <RowsSkeleton rows={4} /> : null}
    </View>
  );

  const empty = sessionLoading || loading ? undefined : !signedIn ? (
    <Notice
      title="Your videos live here"
      body="Sign in to upload pre-recorded videos and keep them in sync across your devices."
      action="Sign in"
      onPress={() => router.push("/sign-in")}
    />
  ) : failed ? (
    <Notice
      title="Couldn't load your videos"
      body="Check your connection and try again."
      action="Retry"
      onPress={() => void reload()}
    />
  ) : upload ? undefined : (
    <Notice
      title="No videos yet"
      body="Add an MP4, MOV or WebM up to 1 GB. It will appear here, ready to loop."
      action="Add video"
      onPress={() => void addVideo()}
    />
  );

  return (
    <FlatList
      className="flex-1 bg-background"
      contentContainerStyle={{ ...readable, ...pad }}
      data={data ?? []}
      keyExtractor={(video) => video.id}
      ListHeaderComponent={header}
      ListEmptyComponent={empty}
      ItemSeparatorComponent={Separator}
      renderItem={({ item }) => (
        <View className="min-h-[60px] flex-row items-center gap-item py-stack pl-margin pr-stack">
          <View className="h-[40px] w-[40px] items-center justify-center rounded-control bg-secondary">
            <SymbolView {...symbolProps("film", { android: "movie" })} size={20} tintColor={c.foreground} />
          </View>
          <View className="flex-1">
            <Text className="font-medium">{item.title}</Text>
            <Text variant="caption">{videoDetail(item)}</Text>
          </View>
          {confirming === item.id ? (
            <View className="flex-row gap-stack">
              <Button variant="ghost" onPress={() => setConfirming(null)}>
                Cancel
              </Button>
              <Pressable
                accessibilityRole="button"
                onPress={() => remove(item)}
                className="min-h-[44px] items-center justify-center rounded-control bg-destructive px-4 active:opacity-80"
              >
                <Text className="font-semibold text-destructive-foreground">Delete</Text>
              </Pressable>
            </View>
          ) : (
            <Pressable
              accessibilityRole="button"
              accessibilityLabel={`Delete ${item.title}`}
              onPress={() => setConfirming(item.id)}
              className="min-h-[44px] min-w-[44px] items-center justify-center rounded-control active:bg-secondary"
            >
              <SymbolView {...symbolProps("trash")} size={20} tintColor={c.mutedForeground} />
            </Pressable>
          )}
        </View>
      )}
    />
  );
}
