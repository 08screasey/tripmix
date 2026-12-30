import dataset from "../../assets/data/tripsit.json"
import { show, showReaction, tagLabel, tidy } from "@/lib/format"
import { MOST_USED } from "@/lib/most-used"
import { CLEAR_RATINGS, ON_HEADER, THEMES, TRIPSIT_RATINGS } from "@/lib/theme"

const nbsp = (s: string) => s.replace(/_/g, "\u00A0")

test.each([
  ["1-2units", "1–2_units"],
  ["6-12 hours", "6–12 hours"],
  ["10 - 20 minutes", "10–20 minutes"],
  ["50mg-100mg", "50_mg–100_mg"],
  [".5-1mg", ".5–1_mg"],
  ["25mg+", "25_mg+"],
  ["5-10x", "5–10x"],
])("writes %s as %s", (from, to) => expect(tidy(from)).toBe(nbsp(to)))

test.each(["2C-T-7", "4-5-MeO", "25i-NBOMe", "5-HT2A", "2019-05-10", "https://x.org/1-2mg"])("leaves %s alone", s =>
  expect(tidy(s)).toBe(s)
)

test("changes only dashes and spaces in all of TripSit's text", () => {
  const flat = (s: string) => s.replace(/\s/g, "").replace(/–/g, "-")
  const walk = (v: unknown): string[] =>
    typeof v === "string" ? [v] : v && typeof v === "object" ? Object.values(v).flatMap(walk) : []
  for (const s of walk(dataset)) if (flat(tidy(s)) !== flat(s)) throw new Error(s)
})

const luminance = (hex: string) => {
  const [r, g, b] = [1, 3, 5]
    .map(i => parseInt(hex.slice(i, i + 2), 16) / 255)
    .map(v => (v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4))
  return 0.2126 * r + 0.7152 * g + 0.0722 * b
}
const contrast = (a: string, b: string) => {
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x)
  return (hi + 0.05) / (lo + 0.05)
}

test.each(Object.entries(THEMES))("%s theme is readable", (name, { colors: c }) => {
  const least = name === "original" ? 4.5 : 7
  for (const back of [c.bg, c.surface]) {
    for (const front of [c.text, c.muted, c.link]) expect(contrast(front, back)).toBeGreaterThanOrEqual(least)
  }
  expect(contrast(c.onAction, c.action)).toBeGreaterThanOrEqual(least)
  expect(contrast(c.text, c.raised)).toBeGreaterThanOrEqual(least)
  expect(contrast(ON_HEADER, c.header)).toBeGreaterThanOrEqual(7)
})

test.each([CLEAR_RATINGS, TRIPSIT_RATINGS])("rating labels are readable on their colours", ratings => {
  for (const { bg, fg } of Object.values(ratings)) expect(contrast(fg, bg)).toBeGreaterThanOrEqual(4.5)
})

test("every most used drug is in TripSit's data", () => {
  const ids = [...dataset.drugs, ...dataset.groups].map(d => d.id)
  for (const id of MOST_USED) expect(ids).toContain(id)
})

test("tags read as words", () => {
  expect(["stimulant", "habit-forming", "ssri"].map(tagLabel)).toEqual(["Stimulant", "Habit forming", "SSRI"])
})

test.each([
  ["other stimulants, and depressants. MXE too", "Other stimulants, and depressants. MXE too"],
  ["aMT is an MAOI", "aMT is an MAOI"],
  ["βk-MDMA is a stimulant", "βk-MDMA is a stimulant"],
  ["5-methoxy", "5-methoxy"],
  ["cannabis (Can potentiate effects)", "Cannabis (can potentiate effects)"],
  ["NOTE: about 2.25 Hours.", "Note: about 2.25 hours."],
])("shows %s as %s", (from, to) => expect(show(from).replace(/\u00A0/g, " ")).toBe(to))

test("showing text changes only its capitals", () => {
  for (const d of dataset.drugs) {
    for (const s of [d.summary ?? "", ...d.warnings.map(w => w.text), ...d.facts.map(f => f.text)]) {
      expect(show(s).toLowerCase()).toBe(tidy(s).toLowerCase())
    }
  }
})

test.each([
  ["Marquis: Yellow > Green/Brown.", "Marquis: Yellow > green/brown."],
  ["Simon's Brown > Red.", "Simon's: Brown > red."],
  ["Ehrlich's Reagent: No colour change.", "Ehrlich's Reagent: No colour change."],
  ["Dark Green.", "Dark green."],
])("shows the reaction %s as %s", (from, to) => expect(showReaction(from)).toBe(to))
