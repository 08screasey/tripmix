/**
 * Splits TripSit's running text into lists for display. It only changes
 * capitals and the punctuation between items. Text that doesn't clearly read
 * as a list is left as sentences.
 */

// Commas inside brackets belong to the item.
const COMMA = /,\s*(?![^()]*\))/
const SENTENCE = /(?<=[a-z)”"]{2}\.)\s+(?=[A-Z])/
const PROSE = /\b(is|are|was|were|may|can|include|includes|reported|describe|described|ranging|limited|users|but)\b/i

const capital = (s: string) => s.charAt(0).toUpperCase() + s.slice(1)

/** "Muscle Relaxant" is "Muscle relaxant". Leaves LSD, 2C-B and CEVs alone. */
const sentenceCase = (s: string) => capital(s.replace(/(?<=[\s/(-])[A-Z](?=[a-z]+\b)/g, letter => letter.toLowerCase()))

export type List = { label?: string; items: string[] }

function split(sentence: string): List {
  const [, label, rest] = /^([A-Z][\w-]*):\s+(.+)$/.exec(sentence) ?? [undefined, undefined, sentence]
  const items = rest.replace(/\.$/, "").split(COMMA).map(item => item.trim()).filter(Boolean)
  const isList = items.length > 1 && items.every(item => item.length <= 90 && !PROSE.test(item))
  if (isList) return { label, items: items.map(item => sentenceCase(item.replace(/^and\s+/, ""))) }
  return { items: [capital(PROSE.test(sentence) ? sentence : sentence.replace(/\.$/, ""))] }
}

/** Effects, side effects and symptoms. */
export function readList(text: string): List[] {
  const lists: List[] = []
  for (const next of text.split(SENTENCE).map(split)) {
    const last = lists.at(-1)
    if (last && !next.label) last.items.push(...next.items)
    else lists.push(next)
  }
  if (lists.length === 1 && lists[0].items.length === 1) return lists
  return lists.map(({ label, items }) => ({ label, items: items.map(item => item.replace(/\.$/, "")) }))
}

export type Detection = { label?: string; rows: { label: string; value: string }[] }

const TIME = String.raw`((?:up to |~)?\d+(?:\s*(?:-|to)\s*\d+)?\s*(?:hrs?|hours?|days?|weeks?))`
const SAMPLE = "(blood|saliva|urine|hair)"
const USE = String.raw`((?:\w+ )*use)`
const ROWS: [RegExp, label: number, value: number][] = [
  [new RegExp(`^${SAMPLE}:?\\s+${TIME}$`, "i"), 1, 2],
  [new RegExp(`^${TIME}\\s+${SAMPLE}$`, "i"), 2, 1],
  [new RegExp(`^${TIME}\\s+${USE}$`, "i"), 2, 1],
]

/** Detection times as a table, or undefined unless every word fits one. */
export function readDetection(text: string): Detection[] | undefined {
  const groups: Detection[] = []
  for (const sentence of text.replace(/\.$/, "").split(/\.\s+/)) {
    const [, label, rest] = new RegExp(`^${USE}:\\s+(.+)$`, "i").exec(sentence) ?? [undefined, undefined, sentence]
    const rows = rest.split(/,\s*/).map(part => {
      for (const [pattern, name, value] of ROWS) {
        const found = pattern.exec(part)
        if (found) return { label: sentenceCase(found[name]), value: capital(found[value]) }
      }
    })
    if (!rows.every(row => row !== undefined)) return undefined
    const last = groups.at(-1)
    if (last && !label) last.rows.push(...rows)
    else groups.push({ label: label && sentenceCase(label), rows })
  }
  return groups
}

export type Study = { text: string; url: string; host?: string }

/** "https://www.nhs.uk/medicines" is "nhs.uk". */
export const hostOf = (url: string) => url.replace(/^https?:\/\/(www\.)?/, "").split("/")[0]

// Some entries run straight on after a PubMed number.
const URL = /https?:\/\/(?:www\.ncbi\.nlm\.nih\.gov\/pubmed\/\d+|\S+)/

/** Separates a study's title from its link. Undefined when it has no link. */
export function readStudy(source: string): Study | undefined {
  // One entry has a second one stuck to it by TripSit's bot command.
  const entry = source.split("~adddrugsource")[0]
  const url = URL.exec(entry)?.[0]
  if (!url) return undefined
  const text = entry.replace(url, "").replace(/^[\s-]+|\s+-?\s*$/g, "").replace(/\s-$/, "")
  const host = hostOf(url)
  return { text: text ? capital(text) : host, url, host: text ? host : undefined }
}

export const readStudies = (sources: string[]) => sources.flatMap(s => readStudy(s) ?? [])
