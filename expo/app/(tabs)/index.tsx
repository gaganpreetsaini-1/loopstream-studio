import { Image } from "expo-image";
import { router } from "expo-router";
import { SymbolView } from "expo-symbols";
import { Pressable, SectionList, View } from "react-native";

import { Notice, Row, RowsSkeleton, ScreenTitle, SectionTitle, Separator } from "@/components/studio-parts";
import { Text } from "@/components/ui/Text";
import { useToast } from "@/components/ui/Toast";
import {
  getStreamSetup,
  listDestinations,
  listVideos,
  saveStreamSetup,
  type GetStreamSetupOutput,
  type ListDestinationsOutput,
  type ListVideosOutput,
} from "@/lib/api.gen";
import { videoDetail } from "@/lib/format";
import { readable } from "@/lib/layout";
import { isBackendAvailable } from "@/lib/lovable-api";
import { useSession } from "@/lib/supabase-auth";
import { symbolProps } from "@/lib/symbols";
import { useTabPadding } from "@/lib/tab-padding";
import { useThemeColors } from "@/lib/theme";
import { useLoad } from "@/lib/use-load";

type Video = ListVideosOutput["videos"][number];
type Destination = ListDestinationsOutput["destinations"][number];
type Item = { kind: "video"; video: Video } | { kind: "destination"; destination: Destination };
interface Studio {
  videos: Video[];
  destinations: Destination[];
  setup: GetStreamSetupOutput;
}

export function platformName(platform: Destination["platform"]): string {
  if (platform === "youtube") return "YouTube Live";
  if (platform === "custom") return "Custom RTMP";
  return "Other";
}

export default function StudioScreen() {
  const c = useThemeColors();
  const pad = useTabPadding();
  const toast = useToast();
  const { session, loading: sessionLoading } = useSession();
  const signedIn = session !== null;
  const { data, failed, loading, reload, setData } = useLoad<Studio>(async () => {
    const [v, d, setup] = await Promise.all([listVideos(), listDestinations(), getStreamSetup()]);
    return { videos: v.videos, destinations: d.destinations, setup };
  }, signedIn);

  function choose(next: GetStreamSetupOutput) {
    if (!data) return;
    const before = data.setup;
    setData((d) => ({ ...d, setup: next }));
    saveStreamSetup(next).catch(() => {
      setData((d) => ({ ...d, setup: before }));
      toast.show({ message: "Couldn't save your stream setup" });
    });
  }

  const selectedVideo = data?.videos.find((v) => v.id === data.setup.videoId) ?? null;
  const selectedDestination = data?.destinations.find((d) => d.id === data.setup.destinationId) ?? null;

  const sections = data
    ? [
        { title: "Video on loop", data: data.videos.map((video): Item => ({ kind: "video", video })) },
        {
          title: "Send to",
          data: data.destinations.map((destination): Item => ({ kind: "destination", destination })),
        },
      ]
    : [];

  const header = (
    <View>
      <ScreenTitle>Studio</ScreenTitle>
      <View className="px-margin">
        {signedIn ? (
          <View className="min-h-[150px] justify-end rounded-card bg-card p-inset">
            <SymbolView {...symbolProps("repeat")} size={28} tintColor={c.mutedForeground} />
            <Text className="mt-item text-[28px] font-bold leading-[34px]">
              {selectedVideo ? selectedVideo.title : "No video on loop"}
            </Text>
            <Text variant="caption" className="mt-inline text-[15px]">
              {selectedVideo
                ? selectedDestination
                  ? `Set to loop on ${selectedDestination.label}`
                  : "Choose where to send it below"
                : "Pick a video below to loop"}
            </Text>
          </View>
        ) : (
          <View className="overflow-hidden rounded-card">
            <Image
              source={require("@/assets/city-at-first-light.jpg")}
              style={{ width: "100%", aspectRatio: 16 / 9 }}
              contentFit="cover"
              transition={200}
              accessibilityLabel="Example loop video: a city skyline at first light"
            />
            <View className="absolute left-item top-item rounded-full bg-black/60 px-item py-inline">
              <Text className="text-[13px] font-semibold text-white">Example</Text>
            </View>
            <View className="bg-card p-inset">
              <Text className="text-[22px] font-bold leading-[28px]">City at first light</Text>
              <Text variant="caption" className="mt-inline text-[15px]">
                A 12:40 video set to loop on YouTube Live
              </Text>
            </View>
          </View>
        )}

        <View className="mt-inset flex-row items-center gap-item">
          <View className="h-[10px] w-[10px] rounded-full bg-muted-foreground" />
          <Text className="flex-1 font-semibold">Encoder not connected</Text>
        </View>
        <Text variant="caption" className="mt-inline text-[15px] leading-[21px]">
          LoopCast can't broadcast yet. Your video and destination are saved here, ready for when a streaming engine
          is connected.
        </Text>
        <Pressable
          accessibilityRole="button"
          accessibilityState={{ disabled: true }}
          accessibilityHint="Unavailable until a streaming engine is connected"
          disabled
          className="mt-inset min-h-[52px] items-center justify-center rounded-control bg-muted"
        >
          <Text className="font-semibold text-muted-foreground">Go live</Text>
        </Pressable>
      </View>

      {sessionLoading || (signedIn && loading) ? (
        <View className="pt-group">
          <RowsSkeleton rows={4} />
        </View>
      ) : !signedIn ? (
        <View className="pt-inset">
          <Notice
            title="Set up your own loop"
            body="Sign in to upload videos, save your stream key and choose what loops where."
            action="Sign in"
            onPress={() => router.push("/sign-in")}
          />
        </View>
      ) : failed && !data ? (
        <View className="pt-inset">
          <Notice
            title="Couldn't load your studio"
            body={
              isBackendAvailable()
                ? "Check your connection and try again."
                : "LoopCast's service can't be reached from here."
            }
            action="Retry"
            onPress={() => void reload()}
          />
        </View>
      ) : null}
    </View>
  );

  return (
    <SectionList
      className="flex-1 bg-background"
      contentContainerStyle={{ ...readable, ...pad }}
      sections={sections}
      keyExtractor={(item) => (item.kind === "video" ? item.video.id : item.destination.id)}
      stickySectionHeadersEnabled={false}
      ListHeaderComponent={header}
      ItemSeparatorComponent={Separator}
      renderSectionHeader={({ section }) => <SectionTitle>{section.title}</SectionTitle>}
      renderSectionFooter={({ section }) =>
        section.data.length > 0 ? null : section.title === "Video on loop" ? (
          <Notice
            title="No videos yet"
            body="Videos you upload appear here to pick for your loop."
            action="Open Library"
            onPress={() => router.push("/library")}
          />
        ) : (
          <Notice
            title="No destinations yet"
            body="Add your YouTube Live or RTMP stream key to choose where the loop goes."
            action="Add destination"
            onPress={() => router.push("/destination")}
          />
        )
      }
      renderItem={({ item }) =>
        item.kind === "video" ? (
          <Row
            icon="film"
            android="movie"
            title={item.video.title}
            detail={videoDetail(item.video)}
            selected={data?.setup.videoId === item.video.id}
            onPress={() => data && choose({ ...data.setup, videoId: item.video.id })}
          />
        ) : (
          <Row
            icon="paperplane"
            title={item.destination.label}
            detail={platformName(item.destination.platform)}
            selected={data?.setup.destinationId === item.destination.id}
            onPress={() => data && choose({ ...data.setup, destinationId: item.destination.id })}
          />
        )
      }
    />
  );
}
