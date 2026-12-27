import type { Substance } from "./combos"

const fold = (s: string) => s.toLowerCase().replace(/α/g, "a").replace(/β/g, "b").replace(/[\s\-_,.()/]/g, "")

const rank = (term: string, query: string) =>
  term === query ? 0 : term.startsWith(query) ? 1 : query.length > 1 && term.includes(query) ? 2 : 9

export type Match = { substance: Substance; alias?: string }

/** Finds substances by name or street name. Best matches first; hyphens and spaces don't matter. */
export function search(all: Substance[], text: string): Match[] {
  const query = fold(text)
  if (!query) return all.map(substance => ({ substance }))
  return all
    .map(substance => {
      const own = Math.min(rank(fold(substance.name), query), rank(fold(substance.id.replace("group:", "")), query))
      let alias: string | undefined
      let best = own
      for (const name of substance.drug?.aliases ?? []) {
        const score = rank(fold(name), query)
        if (score < best) {
          best = score
          alias = name
        }
      }
      const common = substance.drug?.categories.includes("common") || !substance.drug
      return { substance, alias, score: best * 2 + (common ? 0 : 1) }
    })
    .filter(m => m.score < 18)
    .sort((a, b) => a.score - b.score)
    .map(({ substance, alias }) => ({ substance, alias }))
}
