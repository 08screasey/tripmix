import { createContext, use } from "react"
import type { Status } from "@/data/types"

/** TripSit's own dark palette, from the stylesheet of tripsit.me. */
const original = {
  dark: true,
  bg: "#0B0E1A",
  surface: "#141930",
  raised: "#202945",
  line: "#364164",
  text: "#E9ECFB",
  muted: "#9AA3C7",
  link: "#46D8EC",
  action: "#46D8EC",
  onAction: "#0B0E1A",
}

export type Colors = typeof original

export const THEMES = {
  original: { label: "Original", detail: "TripSit's colours", colors: original },
  dark: {
    label: "High contrast dark",
    detail: "White on black, for the night",
    colors: {
      dark: true,
      bg: "#000000",
      surface: "#17191F",
      raised: "#2A2E38",
      line: "#6B7282",
      text: "#FFFFFF",
      muted: "#C9CED8",
      link: "#6FEBF7",
      action: "#FFFFFF",
      onAction: "#000000",
    },
  },
  light: {
    label: "High contrast light",
    detail: "Black on white, for bright sun",
    colors: {
      dark: false,
      bg: "#FFFFFF",
      surface: "#EFF1F5",
      raised: "#DEE2E9",
      line: "#6B7282",
      text: "#000000",
      muted: "#3B414D",
      link: "#00525C",
      action: "#000000",
      onAction: "#FFFFFF",
    },
  },
} satisfies Record<string, { label: string; detail: string; colors: Colors }>

export type ThemeName = keyof typeof THEMES
export const DEFAULT_THEME: ThemeName = "original"

export const ThemeContext = createContext<{ name: ThemeName; choose: (name: ThemeName) => void }>({
  name: DEFAULT_THEME,
  choose: () => {},
})

export const useColors = (): Colors => THEMES[use(ThemeContext).name].colors

export const DISPLAY = "BarlowCondensed_700Bold"

export type Rating = Status | "Not rated"

/**
 * Hues follow TripSit's own chart, except Low Risk & Synergy, which is green as
 * in the original TripMix. Each rating also has its own icon and its name in text.
 */
export const RATINGS: Record<Rating, { bg: string; fg: string; icon: RatingIcon }> = {
  Dangerous: { bg: "#C2183A", fg: "#FFFFFF", icon: "skull-crossbones" },
  Unsafe: { bg: "#F07C1F", fg: "#17120C", icon: "close-octagon" },
  Caution: { bg: "#F6CB2D", fg: "#17150A", icon: "alert" },
  "Not rated": { bg: "#5D6472", fg: "#FFFFFF", icon: "help" },
  "Low Risk & Decrease": { bg: "#4CC3CC", fg: "#0A1719", icon: "arrow-bottom-right" },
  "Low Risk & No Synergy": { bg: "#2C67C4", fg: "#FFFFFF", icon: "arrow-right" },
  "Low Risk & Synergy": { bg: "#2F7D3B", fg: "#FFFFFF", icon: "arrow-top-right" },
}

export type RatingIcon =
  | "skull-crossbones"
  | "close-octagon"
  | "alert"
  | "help"
  | "arrow-bottom-right"
  | "arrow-right"
  | "arrow-top-right"
