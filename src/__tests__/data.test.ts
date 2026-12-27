import dataset from "../../assets/data/tripsit.json"
import { chartKeyFor, pairKey } from "@/data/chart"
import { readDose } from "@/data/dose"
import { normalise, type RawData } from "@/data/normalise"
import { STATUSES, type Dataset } from "@/data/types"
import { compare, compareAll, toSubstance, type Substance } from "@/lib/combos"
import { search } from "@/lib/search"

const data = dataset as unknown as Dataset
const all: Substance[] = [...data.groups, ...data.drugs.map(toSubstance)]
const get = (id: string) => all.find(s => s.id === id)!

describe("bundled data", () => {
  it("has only TripSit's ratings, each with a definition", () => {
    for (const pair of Object.values(data.pairs)) expect(STATUSES).toContain(pair.status)
    for (const status of STATUSES) expect(data.definitions[status]).toBeTruthy()
  })

  it("links every drug to a real chart row or to none", () => {
    for (const drug of data.drugs) {
      if (drug.chartKey) expect(data.chartNames[drug.chartKey]).toBeTruthy()
    }
  })
})

describe("compare", () => {
  it.each([
    ["mdma", "lithium", "Dangerous"],
    ["mdma", "alcohol", "Caution"],
    ["ketamine", "mdma", "Low Risk & Synergy"],
    ["ghb", "alcohol", "Dangerous"],
    ["mdma", "group:maois", "Dangerous"],
  ])("rates %s + %s as %s, in either order", (a, b, status) => {
    expect(compare(data, get(a), get(b)).pair?.status).toBe(status)
    expect(compare(data, get(b), get(a)).pair?.status).toBe(status)
  })

  it("uses the class rating for a member of a class", () => {
    expect(compare(data, get("diazepam"), get("alcohol")).pair).toEqual(data.pairs[pairKey("alcohol", "benzodiazepines")])
  })

  it("never rates a pair TripSit has not rated", () => {
    expect(compare(data, get("mdma"), get("diphenhydramine"))).toMatchObject({ missing: "no-pair" })
    expect(compare(data, get("diazepam"), get("alprazolam"))).toMatchObject({ missing: "same-row" })
    expect(compare(data, get("mdma"), get("modafinil"))).toMatchObject({ missing: "not-on-chart" })
  })

  it("puts the most severe pair first and unrated above low risk", () => {
    const order = compareAll(data, ["ketamine", "mdma", "modafinil", "lithium"].map(get)).map(c => c.pair?.status ?? "none")
    expect(order[0]).toBe("Dangerous")
    expect(order.indexOf("none")).toBeLessThan(order.indexOf("Low Risk & Synergy"))
  })
})

describe("chart rows", () => {
  const chart = new Set(Object.keys(data.chartNames))
  it.each([
    ["2c-b", [], [], "2c-x"],
    ["2c-t-7", [], [], "2c-t-x"],
    ["2c-t-21", [], [], undefined],
    ["25i-nbome", [], [], "nbomes"],
    ["tramadol", [], ["opioid"], "tramadol"],
    ["heroin", [], ["opioid"], "opioids"],
    ["doxylamine", [], [], undefined],
  ])("%s", (id, aliases, categories, expected) => {
    expect(chartKeyFor(id, aliases, categories, chart)).toBe(expected)
  })
})

describe("readDose", () => {
  it("keeps each route's numbers with that route", () => {
    const dose = readDose("Oral Light: 10-20mg Common: 20-40mg Strong: 40mg+ Vapourized Light: 5-10mg | NOTE: careful")
    expect(dose?.table).toEqual([
      { route: "Oral", rows: [{ tier: "Light", amount: "10-20mg" }, { tier: "Common", amount: "20-40mg" }, { tier: "Strong", amount: "40mg+" }] },
      { route: "Vapourized", rows: [{ tier: "Light", amount: "5-10mg" }] },
    ])
    expect(dose?.notes).toEqual(["NOTE: careful"])
  })

  it("shows the original words when any part can't be read", () => {
    for (const text of ["Strong: 25.47.5ug+", "Common: 65-100mg NOTE: off the market", "Oral Common: 16-22mg/kg"]) {
      expect(readDose(text)).toEqual({ text: [text] })
    }
  })

  it("flags records that disagree", () => {
    expect(readDose("Oral Light: 10-20mg", { Oral: { Light: "5-10mg" } })?.conflict).toBe(true)
    expect(readDose("Low: 10-20mg", { Oral: { Light: "10-20mg" } })?.conflict).toBeUndefined()
  })
})

describe("search", () => {
  it.each([
    ["mandy", "mdma"],
    ["ket", "ketamine"],
    ["valium", "diazepam"],
    ["2cb", "2c-b"],
    ["maoi", "group:maois"],
    ["acid", "lsd"],
  ])("%s finds %s first", (text, id) => {
    expect(search(all, text)[0].substance.id).toBe(id)
  })
})

it("rejects ratings it does not know", () => {
  const raw: RawData = { drugs: {}, combos: { a: { b: { status: "Fine" } }, b: {} }, definitions: [] }
  expect(() => normalise(raw, "x", "2026-01-01")).toThrow('Unknown rating "Fine"')
})
