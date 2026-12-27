import { MaterialCommunityIcons } from "@expo/vector-icons"
import { Tabs } from "expo-router"
import { Image, StyleSheet, View } from "react-native"
import { useSafeAreaInsets } from "react-native-safe-area-context"
import { useColors } from "@/lib/theme"

function Header() {
  const c = useColors()
  const { top } = useSafeAreaInsets()
  return (
    <View style={[styles.header, { paddingTop: top + 18, backgroundColor: c.bg, borderColor: c.line }]}>
      <Image
        source={c.dark ? require("../../../assets/images/wordmark.png") : require("../../../assets/images/wordmark-light.png")}
        style={styles.logo}
        resizeMode="contain"
        accessibilityLabel="TripMix"
      />
    </View>
  )
}

const icon =
  (name: keyof typeof MaterialCommunityIcons.glyphMap) =>
  ({ color, size }: { color: string | import("react-native").ColorValue; size: number }) => (
    <MaterialCommunityIcons name={name} color={color as string} size={size} />
  )

export default function TabLayout() {
  const c = useColors()
  return (
    <Tabs
      screenOptions={{
        header: () => <Header />,
        sceneStyle: { backgroundColor: c.bg },
        tabBarActiveTintColor: c.text,
        tabBarInactiveTintColor: c.muted,
        tabBarStyle: { backgroundColor: c.surface, borderTopColor: c.line },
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
  header: { paddingHorizontal: 16, paddingBottom: 16, borderBottomWidth: StyleSheet.hairlineWidth },
  logo: { height: 40, width: 150 },
})
