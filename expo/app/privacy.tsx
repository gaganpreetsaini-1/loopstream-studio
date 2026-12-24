import { ScrollView } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { Text } from "@/components/ui/Text";
import { readable } from "@/lib/layout";

const SECTIONS: { title: string; body: string }[] = [
  {
    title: "What LoopCast stores",
    body: "Your sign-in email, the videos you upload, and the streaming destinations you save, including their server address and stream key. LoopCast keeps no separate profile, name or photo.",
  },
  {
    title: "How it is used",
    body: "Only to show your library and destinations on your devices and to prepare your loop stream. Your videos and stream keys are private to your account and are not shared, sold or used for advertising.",
  },
  {
    title: "Your photo library",
    body: "LoopCast opens your library only when you tap Add video, and reads only the video you pick.",
  },
  {
    title: "Deleting your data",
    body: "Delete a video or destination at any time. Delete account, on the Account tab, permanently removes your videos, destinations, stream keys and sign-in.",
  },
];

export default function PrivacyScreen() {
  const insets = useSafeAreaInsets();
  return (
    <ScrollView
      className="flex-1 bg-background"
      contentInsetAdjustmentBehavior="automatic"
      contentContainerStyle={{ ...readable, padding: 20, paddingBottom: insets.bottom + 20, gap: 8 }}
    >
      {SECTIONS.map((section) => (
        <Text key={section.title} className="pb-item text-[15px] leading-[22px] text-muted-foreground">
          <Text className="font-semibold">{section.title + "\n"}</Text>
          {section.body}
        </Text>
      ))}
    </ScrollView>
  );
}
