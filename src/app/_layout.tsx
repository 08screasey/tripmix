import { BarlowCondensed_700Bold } from "@expo-google-fonts/barlow-condensed/700Bold"
import { useFonts } from "expo-font"
import { router, Stack } from "expo-router"
import * as SplashScreen from "expo-splash-screen"
import { useEffect } from "react"
import { Platform, Pressable, Text } from "react-native"
import { useSafeAreaInsets } from "react-native-safe-area-context"
import { ON_HEADER, useColors } from "@/lib/theme"
import { DataProvider } from "@/state/data"
import { MixProvider } from "@/state/mix"
import { ThemeProvider } from "@/state/theme"

void SplashScreen.preventAutoHideAsync()

function Cancel() {
  return (
    <Pressable accessibilityRole="button" hitSlop={12} onPress={() => router.back()} style={{ paddingHorizontal: 8 }}>
      <Text style={{ color: ON_HEADER, fontSize: 17 }}>Cancel</Text>
    </Pressable>
  )
}

export default function RootLayout() {
  const [loaded, error] = useFonts({ BarlowCondensed_700Bold })
  const ready = loaded || error !== null

  useEffect(() => {
    if (ready) SplashScreen.hide()
  }, [ready])

  if (!ready) return null

  return (
    <ThemeProvider>
      <DataProvider>
        <MixProvider>
          <Screens />
        </MixProvider>
      </DataProvider>
    </ThemeProvider>
  )
}

function Screens() {
  const c = useColors()
  const { bottom } = useSafeAreaInsets()
  // Android draws its own buttons over the app, so pages without tabs stop above them.
  const clear = Platform.OS === "android" ? { paddingBottom: bottom } : undefined
  return (
    <Stack
      screenOptions={{
        headerStyle: { backgroundColor: c.header },
        headerTintColor: ON_HEADER,
        headerBackButtonDisplayMode: "minimal",
        statusBarStyle: "light",
        contentStyle: { backgroundColor: c.bg, ...clear },
      }}
    >
      <Stack.Screen name="(tabs)" options={{ headerShown: false, title: "Back", contentStyle: { backgroundColor: c.bg } }} />
      <Stack.Screen name="pick" options={{ presentation: "modal", title: "Add a drug", headerRight: () => <Cancel /> }} />
      <Stack.Screen name="drug/[id]" options={{ title: "" }} />
      <Stack.Screen name="tag/[tag]" options={{ title: "Drugs" }} />
      <Stack.Screen name="settings" options={{ title: "Settings" }} />
    </Stack>
  )
}
