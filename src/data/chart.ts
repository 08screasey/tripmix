/**
 * Which row of TripSit's combination chart covers a drug. These are the rules
 * TripSit's own bot uses (TripBot, src/global/commands/g.combo.ts), in the same
 * order. Do not add rules of our own: a wrong match would show a wrong rating.
 */
const PATTERNS: [RegExp, string][] = [
  [/^do.$/i, "dox"],
  [/^2c-.$/i, "2c-x"],
  [/^2c-t-.$/i, "2c-t-x"],
  [/^25.-nbome/i, "nbomes"],
  [/^5-meo-..t$/i, "5-meo-xxt"],
]

const CATEGORY_ROWS: [string, string][] = [
  ["benzodiazepine", "benzodiazepines"],
  ["opioid", "opioids"],
  ["ssri", "ssris"],
]

export function chartKeyFor(
  id: string,
  aliases: string[],
  categories: string[],
  chart: Set<string>
): string | undefined {
  const key = match(id, aliases, categories, chart)
  return key && chart.has(key) ? key : undefined
}

function match(id: string, aliases: string[], categories: string[], chart: Set<string>) {
  const pattern = PATTERNS.find(([regex]) => regex.test(id))
  if (pattern) return pattern[1]
  if (id === "ghb" || id === "gbl") return "ghb/gbl"
  if (chart.has(id)) return id
  if (id.includes("amphetamine") || aliases.join().includes("amphetamine")) {
    return "amphetamines"
  }
  return CATEGORY_ROWS.find(([category]) => categories.includes(category))?.[1]
}

/** Display names for chart rows that are classes and have no factsheet. */
export const GROUP_NAMES: Record<string, string> = {
  "2c-t-x": "2C-T-x",
  "2c-x": "2C-x",
  "5-meo-xxt": "5-MeO-xxT",
  amphetamines: "Amphetamines",
  benzodiazepines: "Benzodiazepines",
  dox: "DOx",
  "ghb/gbl": "GHB/GBL",
  maois: "MAOIs",
  nbomes: "NBOMes",
  opioids: "Opioids",
  ssris: "SSRIs",
}

export const pairKey = (a: string, b: string) => (a < b ? `${a}|${b}` : `${b}|${a}`)
