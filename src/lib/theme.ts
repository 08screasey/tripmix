import { useColorScheme } from "react-native"
import type { Status } from "@/data/types"

const dark = {
  bg: "#0B0C10",
  surface: "#17191F",
  raised: "#22252D",
  line: "#343842",
  text: "#F4F5F7",
  muted: "#A9AFBC",
  link: "#5FE3F0",
  action: "#F4F5F7",
  onAction: "#0B0C10",
}
const light: typeof dark = {
  bg: "#F3F4F6",
  surface: "#FFFFFF",
  raised: "#E7E9EE",
  line: "#CDD1D9",
  text: "#14161B",
  muted: "#565D6B",
  link: "#006B78",
  action: "#14161B",
  onAction: "#FFFFFF",
}

export type Colors = typeof dark
export const useColors = (): Colors => (useColorScheme() === "light" ? light : dark)

/** The header stays black in both schemes because the logo is drawn for black. */
export const BRAND_BLACK = "#000000"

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
