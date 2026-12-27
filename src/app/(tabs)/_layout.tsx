import { MaterialCommunityIcons } from "@expo/vector-icons"
import { router, Tabs } from "expo-router"
import type { BottomTabBarButtonProps } from "expo-router/js-tabs"
import { Image, Platform, Pressable, StyleSheet, View } from "react-native"
import { useSafeAreaInsets } from "react-native-safe-area-context"
import { ON_HEADER, useColors } from "@/lib/theme"

function Header() {
  const c = useColors()
  const { top } = useSafeAreaInsets()
  return (
    <View style={[styles.header, { paddingTop: top + 18, backgroundColor: c.header, borderColor: c.line }]}>
      <Image
        source={require("../../../assets/images/wordmark.png")}
        style={styles.logo}
        resizeMode="contain"
        accessibilityLabel="TripMix"
      />
      <Pressable
        accessibilityRole="button"
        accessibilityLabel="Settings"
        accessibilityHint="Change colours or check for new data"
        hitSlop={8}
        onPress={() => router.push("/settings")}
        style={({ pressed }) => [styles.settings, pressed && { opacity: 0.6 }]}
      >
        <MaterialCommunityIcons name="cog-outline" size={26} color={ON_HEADER} />
      </Pressable>
    </View>
  )
}

/** Icon and label, with room above and below. */
const BAR = 68

/**
 * The default tap effect is black, which can't be seen on the dark themes, and
 * spreads past the tab, under Android's own buttons.
 */
function AndroidTab({ children, style, onPress, onLongPress, testID, ...rest }: BottomTabBarButtonProps) {
  const { dark } = useColors()
  return (
    <Pressable
      accessibilityRole="tab"
      accessibilityLabel={rest["aria-label"]}
      accessibilityState={{ selected: rest["aria-selected"] }}
      testID={testID}
      onPress={onPress}
      onLongPress={onLongPress}
      android_ripple={{ color: dark ? "rgba(255, 255, 255, 0.24)" : "rgba(0, 0, 0, 0.14)", borderless: false }}
      style={style}
    >
      {children}
    </Pressable>
  )
}

const icon =
  (name: keyof typeof MaterialCommunityIcons.glyphMap) =>
  ({ color, size }: { color: string | import("react-native").ColorValue; size: number }) => (
    <MaterialCommunityIcons name={name} color={color as string} size={size} />
  )

export default function TabLayout() {
  const c = useColors()
  const { bottom } = useSafeAreaInsets()
  return (
    <Tabs
      screenOptions={{
        header: () => <Header />,
        sceneStyle: { backgroundColor: c.bg },
        tabBarActiveTintColor: c.text,
        tabBarInactiveTintColor: c.muted,
        // The same colour as the page, so the phone's own buttons below don't look like a separate bar.
        tabBarStyle: {
          backgroundColor: c.bg,
          borderTopColor: c.line,
          height: BAR + bottom,
          paddingTop: 8,
          // The iPhone's home indicator already leaves space under the labels.
          paddingBottom: Platform.OS === "ios" ? Math.max(bottom, 8) : bottom + 8,
        },
        tabBarButton: Platform.OS === "android" ? AndroidTab : undefined,
        tabBarLabelStyle: { fontSize: 12, fontWeight: "600" },
      }}
    >
      <Tabs.Screen name="index" options={{ title: "Combine", tabBarIcon: icon("set-center") }} />
      <Tabs.Screen name="drugs" options={{ title: "Drugs", tabBarIcon: icon("format-list-bulleted") }} />
      <Tabs.Screen name="help" options={{ title: "Emergency", tabBarIcon: icon("phone-alert") }} />
      <Tabs.Screen name="about" options={{ title: "About", tabBarIcon: icon("information-outline") }} />
    </Tabs>
  )
}

const styles = StyleSheet.create({
  header: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", paddingHorizontal: 16, paddingBottom: 16, borderBottomWidth: StyleSheet.hairlineWidth },
  logo: { height: 40, width: 150 },
  settings: { width: 44, height: 44, alignItems: "flex-end", justifyContent: "center" },
})
