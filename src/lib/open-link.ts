import { Alert, Linking } from "react-native"
import { hostOf } from "./lists"

/** Opens a web page in the browser, after checking that the person wants to leave the app. */
export function openLink(url: string) {
  Alert.alert(
    "Leave TripMix?",
    `This opens ${hostOf(url)} in your browser. It is not part of TripMix, and you need a connection.`,
    [
      { text: "Stay here", style: "cancel" },
      { text: "Open", onPress: () => void Linking.openURL(url).catch(() => {}) },
    ],
    { cancelable: true }
  )
}
