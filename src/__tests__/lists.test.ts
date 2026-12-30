import dataset from "../../assets/data/tripsit.json"
import type { Dataset } from "@/data/types"
import { CLASS_EXAMPLES } from "@/lib/classes"
import { readDetection, readList, readStudies, readStudy } from "@/lib/lists"

const { drugs } = dataset as unknown as Dataset
const get = (id: string) => drugs.find(d => d.id === id)!
// The "and" before a last item is dropped.
const letters = (s: string) => s.toLowerCase().replace(/\band\b|[^a-z0-9]/g, "")

test("effects become items with matching capitals", () => {
  expect(readList("Closed/Open Eye Visuals, LSD-like, muscle tension, and death.")).toEqual([
    { label: undefined, items: ["Closed/open eye visuals", "LSD-like", "Muscle tension", "Death"] },
  ])
  expect(readList("nausea (mild, at first), panic")[0].items).toEqual(["Nausea (mild, at first)", "Panic"])
})

test("sentences stay whole", () => {
  const text = "Similar to LSD, open eye visuals are common. Some users report nausea, or panic."
  expect(readList(text)[0].items).toEqual([
    "Similar to LSD, open eye visuals are common",
    "Some users report nausea, or panic",
  ])
})

test("no word of TripSit's effects is lost", () => {
  for (const { effects } of drugs) {
    if (!effects) continue
    const shown = readList(effects).flatMap(l => [l.label ?? "", ...l.items]).join(" ")
    expect(letters(shown)).toBe(letters(effects))
  }
})

test("detection times become rows, or stay as written", () => {
  const read = (id: string) => readDetection(get(id).facts.find(f => f.label === "Detection")!.text)
  expect(read("alcohol")).toEqual([
    {
      label: undefined,
      rows: [
        { label: "Blood", value: "12 hrs" },
        { label: "Saliva", value: "6-12 hrs" },
        { label: "Urine", value: "6-24 hrs" },
      ],
    },
  ])
  expect(read("cannabis")?.map(g => [g.label, g.rows.length])).toEqual([["Single use", 4], ["Regular use", 4], ["Oral single use", 1]])
  // "5-8 for regular use" has no unit, so none is guessed.
  expect(read("oxycodone")).toBeUndefined()
})

test("studies split into a title and a link", () => {
  expect(readStudy("A title. - http://www.ncbi.nlm.nih.gov/pubmed/123")).toEqual({
    text: "A title.",
    url: "http://www.ncbi.nlm.nih.gov/pubmed/123",
    host: "ncbi.nlm.nih.gov",
  })
  expect(readStudy("https://www.ncbi.nlm.nih.gov/pubmed/10928310-Effects of")).toMatchObject({ text: "Effects of", url: "https://www.ncbi.nlm.nih.gov/pubmed/10928310" })
  expect(readStudy("A book, page 9")).toBeUndefined()
  for (const study of drugs.flatMap(d => readStudies(d.sources))) expect(study.text).not.toBe("")
})

test("class examples are drugs that TripSit puts in that class", () => {
  const { groups } = dataset as unknown as Dataset
  for (const [id, names] of Object.entries(CLASS_EXAMPLES)) {
    const key = groups.find(g => g.id === id)!.chartKey
    for (const name of names) {
      const drug = drugs.find(d => d.name === name)!
      // TripSit gives MAOIs no members, but these three summaries say they are or contain one.
      if (key === "maois") expect(drug.summary).toMatch(/MAOI/)
      else expect(drug.chartKey).toBe(key)
    }
  }
})
