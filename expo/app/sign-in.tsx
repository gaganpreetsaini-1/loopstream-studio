import { router } from "expo-router";
import { useEffect, useState } from "react";
import { KeyboardAvoidingView, Platform, Pressable, ScrollView, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { SvgXml } from "react-native-svg";

import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Text } from "@/components/ui/Text";
import { lovable, NativeSignInError } from "@/integrations/lovable";
import { readable } from "@/lib/layout";
import { keyboardScrollProps } from "@/lib/motion";
import { signIn, signUp, useSession } from "@/lib/supabase-auth";

const GOOGLE_G =
  '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24"><path fill="#4285F4" d="M23.49 12.27c0-.79-.07-1.54-.19-2.27H12v4.51h6.47c-.29 1.48-1.14 2.73-2.4 3.58v3h3.86c2.26-2.09 3.56-5.17 3.56-8.82z"/><path fill="#34A853" d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.86-3c-1.08.72-2.45 1.16-4.07 1.16-3.13 0-5.78-2.11-6.73-4.96H1.29v3.09C3.26 21.3 7.31 24 12 24z"/><path fill="#FBBC05" d="M5.27 14.29c-.25-.72-.38-1.49-.38-2.29s.14-1.57.38-2.29V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.98-3.09z"/><path fill="#EA4335" d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.98 3.09c.95-2.85 3.6-4.96 6.73-4.96z"/></svg>';

export default function SignInScreen() {
  const insets = useSafeAreaInsets();
  const { session } = useSession();
  const [creating, setCreating] = useState(false);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [message, setMessage] = useState<{ text: string; problem: boolean } | null>(null);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (!session) return;
    if (router.canGoBack()) router.back();
    else router.replace("/");
  }, [session]);

  async function submit() {
    const address = email.trim();
    if (!/^\S+@\S+\.\S+$/.test(address)) return setMessage({ text: "Enter your email address.", problem: true });
    if (password.length < 8) return setMessage({ text: "Use a password of at least 8 characters.", problem: true });
    setMessage(null);
    setBusy(true);
    try {
      if (creating) {
        await signUp(address, password);
        setMessage({ text: "Almost there. If we sent you an email, open its link to finish, then sign in.", problem: false });
        setCreating(false);
      } else {
        await signIn(address, password);
      }
    } catch {
      setMessage({
        text: creating
          ? "Couldn't create the account. The email may already be in use, or the password is too easy to guess."
          : "That email and password don't match an account.",
        problem: true,
      });
    } finally {
      setBusy(false);
    }
  }

  async function google() {
    setMessage(null);
    const result = await lovable.auth.signInWithOAuth("google");
    if (!result.error) return;
    if (result.error instanceof NativeSignInError && result.error.code === "cancelled") return;
    setMessage({ text: "Google sign-in didn't work. Try again.", problem: true });
  }

  return (
    <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === "ios" ? "padding" : "height"}>
      <ScrollView
        className="flex-1 bg-background"
        contentInsetAdjustmentBehavior="automatic"
        contentContainerStyle={{ ...readable, padding: 20, paddingBottom: insets.bottom + 20, gap: 12 }}
        {...keyboardScrollProps}
      >
        <Text className="text-[28px] font-bold leading-[34px]">
          {creating ? "Create your LoopCast account" : "Welcome back"}
        </Text>
        <Text variant="caption" className="pb-stack text-[15px] leading-[21px]">
          Your videos and destinations stay private to your account.
        </Text>

        <Pressable
          accessibilityRole="button"
          onPress={() => void google()}
          className="min-h-[52px] flex-row items-center justify-center gap-[10px] rounded-control border border-[#747775] bg-white px-4 active:opacity-80 dark:border-[#8E918F] dark:bg-[#131314]"
        >
          <View accessible={false}>
            <SvgXml xml={GOOGLE_G} width={18} height={18} />
          </View>
          <Text className="text-[14px] font-medium leading-[20px] text-[#1F1F1F] dark:text-[#E3E3E3]">
            Continue with Google
          </Text>
        </Pressable>

        <Text variant="caption" className="py-stack text-center">
          or use your email
        </Text>

        <Input
          accessibilityLabel="Email"
          value={email}
          onChangeText={setEmail}
          placeholder="Email"
          autoCapitalize="none"
          autoCorrect={false}
          keyboardType="email-address"
          textContentType="emailAddress"
          autoComplete="email"
        />
        <Input
          accessibilityLabel="Password"
          value={password}
          onChangeText={setPassword}
          placeholder="Password"
          secureTextEntry
          textContentType={creating ? "newPassword" : "password"}
          autoComplete={creating ? "new-password" : "current-password"}
        />

        {message ? (
          <Text accessibilityLiveRegion="polite" className={message.problem ? "text-destructive" : "text-foreground"}>
            {message.text}
          </Text>
        ) : null}

        <Button className="mt-stack min-h-[52px]" disabled={busy} onPress={() => void submit()}>
          {busy ? "One moment…" : creating ? "Create account" : "Sign in"}
        </Button>
        <Button
          variant="ghost"
          onPress={() => {
            setCreating(!creating);
            setMessage(null);
          }}
        >
          {creating ? "I already have an account" : "Create an account"}
        </Button>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}
