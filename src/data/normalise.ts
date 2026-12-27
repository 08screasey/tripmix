import { chartKeyFor, GROUP_NAMES, pairKey } from "./chart"
import { readDose } from "./dose"
import { STATUSES, type Dataset, type Drug, type Fact, type Pair, type Status } from "./types"

type RawPair = { status: string; note?: string; sources?: { author?: string; title: string; url?: string }[] }
type RawTiming = Record<string, string>
type RawDrug = {
  name: string
  pretty_name: string
  aliases?: string[]
  categories?: string[]
  properties: Record<string, unknown>
  formatted_dose?: Record<string, Record<string, string>>
  formatted_effects?: string[]
  formatted_onset?: RawTiming
  formatted_duration?: RawTiming
  formatted_aftereffects?: RawTiming
  sources?: Record<string, string[]>
}

export type RawData = {
  drugs: Record<string, RawDrug>
  combos: Record<string, Record<string, RawPair>>
  definitions: { status: string; definition: string }[]
}

const WARNINGS: [string, string][] = [
  ["warning", "Warning"],
  ["risks", "Risks"],
  ["avoid", "Avoid"],
  ["mdma", "With MDMA"],
  ["contraindications", "Contraindications"],
  ["potentiators", "Potentiators"],
  ["general-advice", "Advice"],
  ["note", "Note"],
]

const FACTS: [string, string][] = [
  ["test-kits", "Test kit reactions"],
  ["marquis", "Marquis test"],
  ["overdose-symptoms", "Overdose symptoms"],
  ["adverse-effects", "Adverse effects"],
  ["side-effects", "Side effects"],
  ["tolerance", "Tolerance"],
  ["half-life", "Half-life"],
  ["bioavailability", "Bioavailability"],
  ["dose_to_diazepam", "Diazepam equivalent"],
  ["detection", "Detection"],
  ["vaporization", "Vaporisation"],
  ["pharmacology", "Pharmacology"],
  ["pharmacodynamics", "Pharmacodynamics"],
  ["pharmacokinetics", "Pharmacokinetics"],
  ["legal", "Legal status"],
]

const clean = (value: unknown) =>
  typeof value === "string" ? value.replace(/\s+/g, " ").trim() || undefined : undefined

const pick = (props: Record<string, unknown>, fields: [string, string][]): Fact[] =>
  fields.flatMap(([key, label]) => {
    const text = clean(props[key])
    return text ? [{ label, text }] : []
  })

function timing(label: string, raw: unknown, formatted?: RawTiming) {
  const text = clean(raw)
  if (text) return [{ label, lines: text.split("|").map(l => l.trim()).filter(Boolean) }]
  if (!formatted) return []
  const { _unit, ...values } = formatted
  const lines = Object.entries(values).map(([route, value]) =>
    `${route === "value" ? "" : `${route.replace(/_/g, " ")}: `}${value} ${_unit ?? ""}`.trim()
  )
  return lines.length ? [{ label, lines }] : []
}

function toDrug(id: string, raw: RawDrug, chart: Set<string>): Drug {
  const p = raw.properties
  const aliases = raw.aliases ?? (Array.isArray(p.aliases) ? (p.aliases as string[]) : [])
  const categories = raw.categories ?? []
  return {
    id,
    name: raw.pretty_name || raw.name,
    aliases,
    categories,
    chartKey: chartKeyFor(id, aliases, categories, chart),
    summary: clean(p.summary),
    warnings: pick(p, WARNINGS),
    dose: readDose(clean(p.dose), raw.formatted_dose),
    timing: [
      ...timing("Come-up", p.comeup),
      ...timing("Onset", p.onset, raw.formatted_onset),
      ...timing("Duration", p.duration, raw.formatted_duration),
      ...timing("After-effects", p["after-effects"], raw.formatted_aftereffects),
    ],
    effects: clean(p.effects) ?? clean(raw.formatted_effects?.join(", ")),
    facts: pick(p, FACTS),
    sources: Object.values(raw.sources ?? {}).flat().flatMap(s => clean(s) ?? []),
  }
}

const isStatus = (s: string): s is Status => (STATUSES as readonly string[]).includes(s)

/** Turns TripSit's files into the app's dataset. Throws rather than guess. */
export function normalise(raw: RawData, commit: string, date: string): Dataset {
  const chart = new Set(Object.keys(raw.combos))
  const pairs: Record<string, Pair> = {}

  for (const [a, row] of Object.entries(raw.combos)) {
    for (const [b, entry] of Object.entries(row)) {
      if (a === b) continue
      if (!chart.has(b)) throw new Error(`Unknown chart row: ${b}`)
      if (!isStatus(entry.status)) throw new Error(`Unknown rating "${entry.status}" for ${a} + ${b}`)
      const key = pairKey(a, b)
      const seen = pairs[key]
      // TripSit lists each pair in both directions. If they ever differ, keep the more severe.
      if (seen && STATUSES.indexOf(seen.status) < STATUSES.indexOf(entry.status)) continue
      const note = clean(entry.note)
      const sources = entry.sources?.map(s => ({ author: clean(s.author), title: s.title.trim(), url: clean(s.url) }))
      const same = seen?.status === entry.status ? seen : undefined
      pairs[key] = {
        status: entry.status,
        note: (note?.length ?? 0) > (same?.note?.length ?? 0) ? note : same?.note,
        sources: sources?.length ? sources : same?.sources,
      }
    }
  }

  const definitions = {} as Record<Status, string>
  for (const status of STATUSES) {
    const text = clean(raw.definitions.find(d => d.status === status)?.definition)
    if (!text) throw new Error(`No definition for ${status}`)
    definitions[status] = text
  }

  const drugs = Object.entries(raw.drugs)
    .map(([id, drug]) => toDrug(id, drug, chart))
    .sort((a, b) => a.name.localeCompare(b.name, "en", { numeric: true }))

  const chartNames: Record<string, string> = {}
  const groups = []
  for (const key of chart) {
    const drug = raw.drugs[key]
    if (drug) {
      chartNames[key] = drug.pretty_name
    } else {
      chartNames[key] = GROUP_NAMES[key] ?? key
      groups.push({ id: `group:${key}`, name: chartNames[key], chartKey: key })
    }
  }

  if (drugs.length < 500 || Object.keys(pairs).length < 380) {
    throw new Error(`Data looks incomplete: ${drugs.length} drugs, ${Object.keys(pairs).length} pairs`)
  }
  // Round-trip so undefined fields are dropped the same way on disk and in memory.
  return JSON.parse(JSON.stringify({ schema: 1, commit, date, definitions, chartNames, drugs, groups, pairs }))
}
