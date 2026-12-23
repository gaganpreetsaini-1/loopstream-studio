import type { AndroidSymbol, SFSymbol } from "expo-symbols";
import { SymbolView } from "expo-symbols";
import { Pressable, View } from "react-native";

import { Button } from "@/components/ui/Button";
import { Text } from "@/components/ui/Text";
import { symbolProps } from "@/lib/symbols";
import { useThemeColors } from "@/lib/theme";

export function ScreenTitle({ children }: { children: string }) {
  return (
    <Text accessibilityRole="header" className="px-margin pb-item pt-inset text-[34px] font-bold leading-[41px]">
      {children}
    </Text>
  );
}

export function SectionTitle({ children }: { children: string }) {
  return (
    <Text accessibilityRole="header" className="px-margin pb-stack pt-group text-[22px] font-bold leading-[28px]">
      {children}
    </Text>
  );
}

export function Separator() {
  return <View className="ml-margin h-hairline bg-border" />;
}

/** One list row: the whole row is the target, with an icon, a title, one quiet detail and a trailing mark. */
export function Row({
  icon,
  android,
  title,
  detail,
  onPress,
  selected,
  chevron,
}: {
  icon: SFSymbol;
  android?: AndroidSymbol;
  title: string;
  detail?: string;
  onPress?: () => void;
  selected?: boolean;
  chevron?: boolean;
}) {
  const c = useThemeColors();
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={selected === undefined ? undefined : { selected }}
      disabled={!onPress}
      onPress={onPress}
      className="min-h-[60px] flex-row items-center gap-item px-margin py-stack active:bg-secondary"
    >
      <View className="h-[40px] w-[40px] items-center justify-center rounded-control bg-secondary">
        <SymbolView {...symbolProps(icon, android ? { android } : {})} size={20} tintColor={c.foreground} />
      </View>
      <View className="flex-1">
        <Text className="font-medium">{title}</Text>
        {detail ? <Text variant="caption">{detail}</Text> : null}
      </View>
      {selected === undefined ? null : (
        <SymbolView
          {...symbolProps(selected ? "checkmark.circle.fill" : "circle", {
            android: selected ? "check_circle" : "radio_button_unchecked",
          })}
          size={24}
          tintColor={selected ? c.primary : c.border}
        />
      )}
      {chevron ? <SymbolView {...symbolProps("chevron.right")} size={16} tintColor={c.mutedForeground} /> : null}
    </Pressable>
  );
}

/** Grey blocks in the shape of rows, shown while a list is on its way. */
export function RowsSkeleton({ rows = 3 }: { rows?: number }) {
  return (
    <View accessibilityLabel="Loading">
      {Array.from({ length: rows }, (_, i) => (
        <View key={i} className="min-h-[60px] flex-row items-center gap-item px-margin py-stack">
          <View className="h-[40px] w-[40px] rounded-control bg-muted" />
          <View className="flex-1 gap-stack">
            <View className="h-[14px] w-2/3 rounded-full bg-muted" />
            <View className="h-[12px] w-1/3 rounded-full bg-muted" />
          </View>
        </View>
      ))}
    </View>
  );
}

/** A short message with one button: an empty list, a failed load, or the invitation to sign in. */
export function Notice({
  title,
  body,
  action,
  onPress,
}: {
  title: string;
  body: string;
  action: string;
  onPress: () => void;
}) {
  return (
    <View className="gap-stack px-margin py-inset">
      <Text className="font-semibold">{title}</Text>
      <Text variant="caption" className="text-[15px] leading-[21px]">
        {body}
      </Text>
      <Button variant="tinted" className="mt-stack self-start" onPress={onPress}>
        {action}
      </Button>
    </View>
  );
}
