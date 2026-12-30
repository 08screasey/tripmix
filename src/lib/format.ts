const UNITS =
  "mcg|[uµμmk]?g|m[lL]|units?|seeds?|seconds?|secs?|minutes?|mins?|hours?|hrs?|hr|h|days?|weeks?"
const NUMBER = String.raw`(?:\d[\d,]*(?:\.\d+)?|\.\d+)`

// Not part of a chemical name, date, code or link, such as "4-5-MeO" or "2019-05-10".
const RANGE = new RegExp(String.raw`(?<![\w.,/–-])(${NUMBER}(?:${UNITS})?)\s*[-–]\s*(${NUMBER})(?![\d/–-]|[.,]\d)`, "gi")
const UNIT = new RegExp(String.raw`(?<![\w.,/-])(${NUMBER})(${UNITS})(?![\w-])`, "gi")

/**
 * Writes TripSit's ranges and units one way for display: "6-12hours" becomes
 * "6–12 hours". It only touches dashes and spaces, never a number or a word.
 */
export const tidy = (text: string) =>
  text
    .split(/(https?:\S+|doi\S*)/i)
    .map((part, i) => (i % 2 ? part : part.replace(RANGE, "$1–$2").replace(UNIT, "$1\u00A0$2")))
    .join("")

/** Capitals for a text that stands on its own: a sentence, a warning or one line of a list. */
function capitals(text: string) {
  return text
    // Only plain words. Names such as "aMT", "βk-MDMA" and "2c-t-7" keep their own capitals.
    .replace(/^[a-z](?=[a-z]+(?![\w-]))/, letter => letter.toUpperCase())
    .replace(/\bNOTE:/g, "Note:")
    .replace(/(?<=\d(?:mg)?[\s\u00A0]?)(?:Hours?|Minutes?|Once)\b/g, word => word.toLowerCase())
    .replace(/(?<=\()(?:Can|Depend[ae]nt|Depending|Highly|Very|Dose)\b(?!-)/g, word => word.toLowerCase())
}

/** TripSit's text ready to show: tidy ranges and units, and matching capitals. */
export const show = (text: string) => capitals(tidy(text))

/** A test kit colour, such as "Marquis: Yellow > green/brown". */
export function showReaction(text: string) {
  const [, kit, colour] = /^(Simon's(?= )|[^:]+(?=:)):?\s+(.+)$/.exec(text) ?? [undefined, undefined, text]
  const lower = capitals(colour.replace(/(?<=[\s/(-])[A-Z](?=[a-z]+\b)/g, letter => letter.toLowerCase()))
  return kit ? `${kit}: ${lower}` : lower
}

/** TripSit's tag as shown in the app: "habit-forming" is "Habit forming". */
export function tagLabel(tag: string) {
  if (tag === "ssri") return "SSRI"
  return tag[0].toUpperCase() + tag.slice(1).replaceAll("-", " ")
}
