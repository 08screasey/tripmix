import { Alert, Linking } from "react-native"
import { hostOf } from "./lists"

/** TripSit's own pages, including its projects on GitHub. */
export const isTripSit = (url: string) =>
  /^https?:\/\/(([\w-]+\.)*tripsit\.me|(www\.)?github\.com\/tripsit)(?=[/?#:]|$)/i.test(url)

/** Opens a web page in the browser, after checking that the person wants to. */
export function openLink(url: string) {
  const page = `This opens ${hostOf(url)} in your browser.`
  const [title, message] = isTripSit(url)
    ? ["Open TripSit?", `${page} You need an internet connection.`]
    : ["Leave TripMix?", `${page} It is not part of TripMix, and you need an internet connection.`]
  Alert.alert(
    title,
    message,
    [
      { text: "Stay here", style: "cancel" },
      { text: "Open", onPress: () => void Linking.openURL(url).catch(() => {}) },
    ],
    { cancelable: true }
  )
}
