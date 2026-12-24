import { router, useLocalSearchParams } from "expo-router";
import { useState } from "react";
import { KeyboardAvoidingView, Platform, Pressable, ScrollView, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { SegmentedControl } from "@/components/native";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Text } from "@/components/ui/Text";
import { useToast } from "@/components/ui/Toast";
import { ApiError, createDestination, deleteDestination, updateDestination } from "@/lib/api.gen";
import { readable } from "@/lib/layout";
import { keyboardScrollProps } from "@/lib/motion";

const YOUTUBE_URL = "rtmp://a.rtmp.youtube.com/live2";
type Platform_ = "youtube" | "custom";

export default function DestinationScreen() {
  const insets = useSafeAreaInsets();
  const toast = useToast();
  const params = useLocalSearchParams<{ id?: string; label?: string; serverUrl?: string; platform?: string }>();
  const id = params.id;
  const [platform, setPlatform] = useState<Platform_>(params.platform === "custom" ? "custom" : "youtube");
  const [label, setLabel] = useState(params.label ?? "");
  const [serverUrl, setServerUrl] = useState(params.serverUrl ?? YOUTUBE_URL);
  const [streamKey, setStreamKey] = useState("");
  const [problem, setProblem] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [confirming, setConfirming] = useState(false);

  function changePlatform(next: Platform_) {
    setPlatform(next);
    setServerUrl(next === "youtube" ? YOUTUBE_URL : "");
  }

  async function save() {
    const name = label.trim() || (platform === "youtube" ? "YouTube Live" : "");
    const url = serverUrl.trim();
    const key = streamKey.trim();
    if (!name) return setProblem("Give this destination a name.");
    if (!/^rtmps?:\/\/[^\s/]+(\/\S*)?$/i.test(url)) return setProblem("The server address must start with rtmp:// or rtmps://");
    if (!id && key.length < 4) return setProblem("Paste the stream key from your streaming platform.");
    if (id && key.length > 0 && key.length < 4) return setProblem("That stream key looks too short.");
    setProblem(null);
    setBusy(true);
    try {
      if (id) {
        await updateDestination({ id, label: name, serverUrl: url, ...(key ? { streamKey: key } : {}) });
      } else {
        await createDestination({ platform, label: name, serverUrl: url, streamKey: key });
      }
      toast.show({ message: "Destination saved" });
      router.back();
    } catch (e) {
      setProblem(
        e instanceof ApiError && e.status === 401
          ? "Sign in to save destinations."
          : "Couldn't save the destination. Try again.",
      );
    } finally {
      setBusy(false);
    }
  }

  async function remove() {
    if (!id) return;
    setBusy(true);
    try {
      await deleteDestination({ id });
      toast.show({ message: "Destination deleted" });
      router.back();
    } catch {
      setProblem("Couldn't delete the destination. Try again.");
      setBusy(false);
    }
  }

  return (
    <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === "ios" ? "padding" : "height"}>
      <ScrollView
        className="flex-1 bg-background"
        contentInsetAdjustmentBehavior="automatic"
        contentContainerStyle={{ ...readable, padding: 20, paddingBottom: insets.bottom + 20, gap: 12 }}
        {...keyboardScrollProps}
      >
        {id ? null : (
          <SegmentedControl
            options={[
              { label: "YouTube Live", value: "youtube" },
              { label: "Custom RTMP", value: "custom" },
            ]}
            value={platform}
            onChange={changePlatform}
          />
        )}
        {platform === "youtube" ? (
          <Text variant="caption" className="text-[15px] leading-[21px]">
            In YouTube Studio, choose Create, then Go live, then Stream. Copy the stream key shown there and paste it
            below.
          </Text>
        ) : (
          <Text variant="caption" className="text-[15px] leading-[21px]">
            Use the server address and stream key your streaming platform gives you.
          </Text>
        )}

        <View className="gap-inline pt-stack">
          <Text variant="caption">Name</Text>
          <Input
            accessibilityLabel="Name"
            value={label}
            onChangeText={setLabel}
            placeholder={platform === "youtube" ? "YouTube Live" : "My channel"}
            maxLength={60}
          />
        </View>
        <View className="gap-inline">
          <Text variant="caption">Server address</Text>
          <Input
            accessibilityLabel="Server address"
            value={serverUrl}
            onChangeText={setServerUrl}
            placeholder="rtmp://"
            autoCapitalize="none"
            autoCorrect={false}
            keyboardType="url"
          />
        </View>
        <View className="gap-inline">
          <Text variant="caption">Stream key</Text>
          <Input
            accessibilityLabel="Stream key"
            value={streamKey}
            onChangeText={setStreamKey}
            placeholder={id ? "Saved. Leave empty to keep it" : "Paste your stream key"}
            autoCapitalize="none"
            autoCorrect={false}
            secureTextEntry
          />
          <Text variant="caption">Your key is stored privately and never shown again after saving.</Text>
        </View>

        {problem ? (
          <Text accessibilityLiveRegion="polite" className="text-destructive">
            {problem}
          </Text>
        ) : null}

        <Button className="mt-stack min-h-[52px]" disabled={busy} onPress={() => void save()}>
          {busy ? "Saving…" : "Save destination"}
        </Button>

        {id ? (
          confirming ? (
            <View className="mt-group flex-row items-center gap-item">
              <Button variant="tinted" disabled={busy} onPress={() => setConfirming(false)}>
                Cancel
              </Button>
              <Pressable
                accessibilityRole="button"
                disabled={busy}
                onPress={() => void remove()}
                className="min-h-[44px] items-center justify-center rounded-control bg-destructive px-4 active:opacity-80"
              >
                <Text className="font-semibold text-destructive-foreground">Delete destination</Text>
              </Pressable>
            </View>
          ) : (
            <Pressable
              accessibilityRole="button"
              onPress={() => setConfirming(true)}
              className="mt-group min-h-[44px] justify-center self-start active:opacity-60"
            >
              <Text className="text-destructive">Delete destination</Text>
            </Pressable>
          )
        ) : null}
      </ScrollView>
    </KeyboardAvoidingView>
  );
}
