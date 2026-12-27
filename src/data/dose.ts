import type { Dose, DoseRoute } from "./types"

const ROUTE =
  "Oral|Insufflated|Smoked|Vapou?ri[sz]ed|Rectal|Plugged|Sublingual|Buccal|Intravenous|Intramuscular|Transdermal|IV|IM"
const TIER = "Threshold|Light|Low|Common|Medium|Moderate|Strong|Heavy|Dangerous|Fatal"
const UNIT = "(?:mg|ug|µg|μg|g|ml|units)"
const NUMBER = `(?:\\d+(?:\\.\\d+)?|\\.\\d+)\\s*\\+?\\s*(?:${UNIT}\\b)?(?:'s)?\\s*\\+?`

const routeRe = new RegExp(`\\s*((?:${ROUTE})(?:\\s*/\\s*(?:${ROUTE}))*)\\b\\s*:?\\s*`, "iy")
const tierRe = new RegExp(`\\s*(${TIER})\\b\\s*:?\\s*`, "iy")
const amountRe = new RegExp(`([~<>]?\\s*${NUMBER}(?:\\s*-\\s*${NUMBER})?)(?:\\.(?!\\d))?\\s*`, "iy")

const noteRe = /^\s*(?:note|warning|nb)\b/i

const take = (re: RegExp, text: string, at: number) => {
  re.lastIndex = at
  return re.exec(text)
}

/**
 * Reads one stretch of TripSit's dose text, such as "Oral Light: 5mg Common: 10mg".
 * Returns undefined unless every character is accounted for, so a misread can
 * never drop or move a number.
 */
function readRoutes(text: string): DoseRoute[] | undefined {
  const routes: DoseRoute[] = []
  let at = 0
  while (at < text.length) {
    const route = take(routeRe, text, at)
    if (route) {
      at += route[0].length
      routes.push({ route: route[1].trim(), rows: [] })
    }
    const tier = take(tierRe, text, at)
    if (!tier) return undefined
    at += tier[0].length
    const amount = take(amountRe, text, at)
    if (!amount) return undefined
    at += amount[0].length
    if (!routes.length) routes.push({ rows: [] })
    routes[routes.length - 1].rows.push({
      tier: tier[1],
      amount: amount[1].replace(/'s/g, "").replace(/\s+/g, " ").trim(),
    })
  }
  return routes.length && routes.every(r => r.rows.length) ? routes : undefined
}

type Formatted = Record<string, Record<string, string>>

export function readDose(raw?: string, formatted?: Formatted): Dose | undefined {
  if (!raw?.trim()) {
    if (!formatted) return undefined
    const table = Object.entries(formatted).map(([route, tiers]) => ({
      route: route.replace(/_/g, " "),
      rows: sortTiers(Object.entries(tiers).map(([tier, amount]) => ({ tier, amount }))),
    }))
    return { table }
  }

  const parts = raw.split("|").map(p => p.replace(/\s+/g, " ").trim()).filter(Boolean)
  const notes = parts.filter(p => noteRe.test(p))
  const body = parts.filter(p => !noteRe.test(p))
  const read = body.map(readRoutes)
  const table = read.every(Boolean) ? (read.flat() as DoseRoute[]) : undefined
  return {
    ...(body.length ? (table ? { table } : { text: body }) : {}),
    ...(notes.length ? { notes } : {}),
    ...(table && formatted && disagrees(table, formatted) ? { conflict: true } : {}),
  }
}

const ORDER = ["threshold", "light", "low", "common", "medium", "moderate", "strong", "heavy", "dangerous", "fatal"]
const sortTiers = (rows: DoseRoute["rows"]) =>
  [...rows].sort((a, b) => ORDER.indexOf(a.tier.toLowerCase()) - ORDER.indexOf(b.tier.toLowerCase()))

const SAME_TIER: Record<string, string> = { low: "light", medium: "common", moderate: "common" }
const tierId = (t: string) => SAME_TIER[t.toLowerCase()] ?? t.toLowerCase()
const routeId = (r = "oral") => {
  const id = r.toLowerCase().trim()
  if (id === "plugged") return "rectal"
  return id.startsWith("vap") ? "vapourized" : id
}
const numbers = (s: string) => (s.match(/\d+(?:\.\d+)?|\.\d+/g) ?? []).map(Number).join("-")

function disagrees(table: DoseRoute[], formatted: Formatted) {
  const written = new Map<string, Set<string>>()
  for (const { route, rows } of table) {
    for (const one of (route ?? "oral").split("/")) {
      for (const { tier, amount } of rows) {
        const key = `${routeId(one)}:${tierId(tier)}`
        written.set(key, (written.get(key) ?? new Set()).add(numbers(amount)))
      }
    }
  }
  return Object.entries(formatted).some(([route, tiers]) =>
    Object.entries(tiers).some(([tier, amount]) => {
      const seen = written.get(`${routeId(route)}:${tierId(tier)}`)
      return seen !== undefined && !seen.has(numbers(amount))
    })
  )
}
