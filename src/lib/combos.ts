import { pairKey } from "@/data/chart"
import { STATUSES, type Dataset, type Drug, type Pair, type Status } from "@/data/types"

/** Anything a person can pick: a drug, or a class such as MAOIs. */
export type Substance = { id: string; name: string; chartKey?: string; drug?: Drug }

export type Comparison = {
  a: Substance
  b: Substance
  pair?: Pair
  /** Why there is no rating. */
  missing?: "same-row" | "not-on-chart" | "no-pair"
}

export const toSubstance = (drug: Drug): Substance => ({
  id: drug.id,
  name: drug.name,
  chartKey: drug.chartKey,
  drug,
})

/** True when the rating is for a class the drug belongs to, not the drug itself. */
export const ratedAsClass = (s: Substance) =>
  Boolean(s.drug && s.chartKey && s.chartKey !== s.drug.id)

export function compare(data: Dataset, a: Substance, b: Substance): Comparison {
  if (!a.chartKey || !b.chartKey) return { a, b, missing: "not-on-chart" }
  if (a.chartKey === b.chartKey) return { a, b, missing: "same-row" }
  const pair = data.pairs[pairKey(a.chartKey, b.chartKey)]
  return pair ? { a, b, pair } : { a, b, missing: "no-pair" }
}

// An unrated pair could be anything, so it goes above every low-risk rating.
const severity = (c: Comparison) =>
  c.pair ? STATUSES.indexOf(c.pair.status) : STATUSES.indexOf("Caution") + 0.5

/** Every pair among the chosen substances, most severe first. */
export function compareAll(data: Dataset, chosen: Substance[]): Comparison[] {
  return chosen
    .flatMap((a, i) => chosen.slice(i + 1).map(b => compare(data, a, b)))
    .sort((x, y) => severity(x) - severity(y))
}

/** All chart ratings for one row, grouped by rating, most severe first. */
export function ratingsFor(data: Dataset, chartKey: string) {
  const byStatus = new Map<Status, string[]>()
  const unrated: string[] = []
  for (const [other, name] of Object.entries(data.chartNames)) {
    if (other === chartKey) continue
    const pair = data.pairs[pairKey(chartKey, other)]
    if (pair) byStatus.set(pair.status, [...(byStatus.get(pair.status) ?? []), name])
    else unrated.push(name)
  }
  const sort = (names: string[]) => names.sort((a, b) => a.localeCompare(b))
  return {
    rated: STATUSES.filter(s => byStatus.has(s)).map(status => ({
      status,
      names: sort(byStatus.get(status)!),
    })),
    unrated: sort(unrated),
  }
}
