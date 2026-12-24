import { router } from "expo-router";
import { useState } from "react";
import { Pressable, ScrollView, View } from "react-native";

import { Notice, Row, RowsSkeleton, ScreenTitle, Separator } from "@/components/studio-parts";
import { Button } from "@/components/ui/Button";
import { Text } from "@/components/ui/Text";
import { useToast } from "@/components/ui/Toast";
import { deleteAccount } from "@/lib/api.gen";
import { readable } from "@/lib/layout";
import { signOut, useSession } from "@/lib/supabase-auth";
import { useTabPadding } from "@/lib/tab-padding";

export default function AccountScreen() {
  const pad = useTabPadding();
  const toast = useToast();
  const { session, loading } = useSession();
  const [confirming, setConfirming] = useState(false);
  const [deleting, setDeleting] = useState(false);

  async function removeAccount() {
    setDeleting(true);
    try {
      await deleteAccount();
      await signOut();
      toast.show({ message: "Account deleted" });
    } catch {
      toast.show({ message: "Couldn't delete your account. Try again." });
    } finally {
      setDeleting(false);
      setConfirming(false);
    }
  }

  return (
    <ScrollView className="flex-1 bg-background" contentContainerStyle={{ ...readable, ...pad }}>
      <ScreenTitle>Account</ScreenTitle>
      {loading ? (
        <RowsSkeleton rows={2} />
      ) : session ? (
        <View className="px-margin pb-item">
          <Text variant="caption">Signed in as</Text>
          <Text className="text-[22px] font-bold leading-[28px]">{session.user.email ?? "Your account"}</Text>
          <Button variant="tinted" className="mt-inset self-start" onPress={() => void signOut()}>
            Sign out
          </Button>
        </View>
      ) : (
        <Notice
          title="You're not signed in"
          body="Sign in to keep your videos and destinations in sync across your devices."
          action="Sign in"
          onPress={() => router.push("/sign-in")}
        />
      )}

      <View className="pt-group">
        <Separator />
        <Row icon="lock" title="Privacy policy" chevron onPress={() => router.push("/privacy")} />
        <Separator />
      </View>

      {session ? (
        <View className="gap-stack px-margin pt-pause">
          {confirming ? (
            <>
              <Text className="font-semibold">Delete your account?</Text>
              <Text variant="caption" className="text-[15px] leading-[21px]">
                This permanently removes your videos, destinations and stream keys. It can't be undone.
              </Text>
              <View className="mt-stack flex-row gap-item">
                <Button variant="tinted" disabled={deleting} onPress={() => setConfirming(false)}>
                  Cancel
                </Button>
                <Pressable
                  accessibilityRole="button"
                  disabled={deleting}
                  onPress={() => void removeAccount()}
                  className="min-h-[44px] items-center justify-center rounded-control bg-destructive px-4 active:opacity-80"
                >
                  <Text className="font-semibold text-destructive-foreground">
                    {deleting ? "Deleting…" : "Delete everything"}
                  </Text>
                </Pressable>
              </View>
            </>
          ) : (
            <Pressable
              accessibilityRole="button"
              onPress={() => setConfirming(true)}
              className="min-h-[44px] justify-center self-start active:opacity-60"
            >
              <Text className="text-destructive">Delete account</Text>
            </Pressable>
          )}
        </View>
      ) : null}
    </ScrollView>
  );
}
