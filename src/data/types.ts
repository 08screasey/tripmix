/** TripSit's own category names, most severe first. Never reword these. */
export const STATUSES = [
  "Dangerous",
  "Unsafe",
  "Caution",
  "Low Risk & Decrease",
  "Low Risk & No Synergy",
  "Low Risk & Synergy",
] as const

export type Status = (typeof STATUSES)[number]

export type Reference = { author?: string; title: string; url?: string }

export type Pair = { status: Status; note?: string; sources?: Reference[] }

export type DoseRoute = {
  /** Undefined when TripSit does not state a route. */
  route?: string
  rows: { tier: string; amount: string }[]
}

export type Dose = {
  /** Present only when every word of TripSit's dose text could be read as a table. */
  table?: DoseRoute[]
  /** TripSit's dose text as written, used when it can't be read as a table. */
  text?: string[]
  notes?: string[]
  /** TripSit holds two dose records for a drug, and for this one they disagree. */
  conflict?: boolean
}

export type Fact = { label: string; text: string }

export type Drug = {
  id: string
  name: string
  aliases: string[]
  categories: string[]
  /** Row of TripSit's combination chart that covers this drug. */
  chartKey?: string
  summary?: string
  warnings: Fact[]
  dose?: Dose
  timing: { label: string; lines: string[] }[]
  effects?: string
  facts: Fact[]
  sources: string[]
}

/** A chart row that covers a class of drugs, such as MAOIs. */
export type Group = { id: string; name: string; chartKey: string }

export type Dataset = {
  schema: 1
  commit: string
  /** Date of the TripSit commit, ISO 8601. */
  date: string
  definitions: Record<Status, string>
  chartNames: Record<string, string>
  drugs: Drug[]
  groups: Group[]
  /** Keyed by pairKey(). */
  pairs: Record<string, Pair>
}
