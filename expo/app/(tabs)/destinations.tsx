import { router } from "expo-router";
import { FlatList, View } from "react-native";

import { Notice, Row, RowsSkeleton, ScreenTitle, Separator } from "@/components/studio-parts";
import { Button } from "@/components/ui/Button";
import { listDestinations } from "@/lib/api.gen";
import { readable } from "@/lib/layout";
import { useSession } from "@/lib/supabase-auth";
import { useTabPadding } from "@/lib/tab-padding";
import { useLoad } from "@/lib/use-load";

import { platformName } from "./index";

export default function DestinationsScreen() {
  const pad = useTabPadding();
  const { session, loading: sessionLoading } = useSession();
  const signedIn = session !== null;
  const { data, failed, loading, reload } = useLoad(async () => (await listDestinations()).destinations, signedIn);

  const header = (
    <View>
      <ScreenTitle>Destinations</ScreenTitle>
      {signedIn ? (
        <View className="px-margin pb-item">
          <Button className="min-h-[52px]" onPress={() => router.push("/destination")}>
            Add destination
          </Button>
        </View>
      ) : null}
      {sessionLoading || (signedIn && loading) ? <RowsSkeleton /> : null}
    </View>
  );

  const empty = sessionLoading || loading ? undefined : !signedIn ? (
    <Notice
      title="Where your loop goes"
      body="Sign in to save a YouTube Live stream key or any custom RTMP server."
      action="Sign in"
      onPress={() => router.push("/sign-in")}
    />
  ) : failed ? (
    <Notice
      title="Couldn't load your destinations"
      body="Check your connection and try again."
      action="Retry"
      onPress={() => void reload()}
    />
  ) : (
    <Notice
      title="No destinations yet"
      body="Add YouTube Live with the stream key from YouTube Studio, or any RTMP server."
      action="Add destination"
      onPress={() => router.push("/destination")}
    />
  );

  return (
    <FlatList
      className="flex-1 bg-background"
      contentContainerStyle={{ ...readable, ...pad }}
      data={data ?? []}
      keyExtractor={(d) => d.id}
      ListHeaderComponent={header}
      ListEmptyComponent={empty}
      ItemSeparatorComponent={Separator}
      renderItem={({ item }) => (
        <Row
          icon="paperplane"
          title={item.label}
          detail={platformName(item.platform)}
          chevron
          onPress={() =>
            router.push({
              pathname: "/destination",
              params: { id: item.id, label: item.label, serverUrl: item.serverUrl, platform: item.platform },
            })
          }
        />
      )}
    />
  );
}
