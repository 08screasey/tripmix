import { BarlowCondensed_700Bold } from "@expo-google-fonts/barlow-condensed/700Bold"
import { useFonts } from "expo-font"
import { router, Stack } from "expo-router"
import * as SplashScreen from "expo-splash-screen"
import { useEffect } from "react"
import { Pressable, Text } from "react-native"
import { useColors } from "@/lib/theme"
import { DataProvider } from "@/state/data"
import { MixProvider } from "@/state/mix"
import { ThemeProvider } from "@/state/theme"

void SplashScreen.preventAutoHideAsync()

function Cancel() {
  const c = useColors()
  return (
    <Pressable accessibilityRole="button" hitSlop={12} onPress={() => router.back()} style={{ paddingHorizontal: 8 }}>
      <Text style={{ color: c.text, fontSize: 17 }}>Cancel</Text>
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
  return (
    <Stack
      screenOptions={{
        headerStyle: { backgroundColor: c.bg },
        headerTintColor: c.text,
        headerBackButtonDisplayMode: "minimal",
        statusBarStyle: c.dark ? "light" : "dark",
        contentStyle: { backgroundColor: c.bg },
      }}
    >
      <Stack.Screen name="(tabs)" options={{ headerShown: false, title: "Back" }} />
      <Stack.Screen name="pick" options={{ presentation: "modal", title: "Add a drug", headerRight: () => <Cancel /> }} />
      <Stack.Screen name="drug/[id]" options={{ title: "" }} />
    </Stack>
  )
}
