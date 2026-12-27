import { File, Paths } from "expo-file-system"
import { createContext, use, useMemo, useState, type ReactNode } from "react"
import bundledJson from "../../assets/data/tripsit.json"
import { downloadDataset } from "@/data/source"
import type { Dataset } from "@/data/types"
import { toSubstance, type Substance } from "@/lib/combos"

const bundled = bundledJson as unknown as Dataset
const savedFile = () => new File(Paths.document, "tripsit.json")

/** Uses a downloaded copy only if it is readable and newer than the one in the app. */
export function loadDataset(): Dataset {
  try {
    const file = savedFile()
    if (file.exists) {
      const saved = JSON.parse(file.textSync()) as Dataset
      if (saved.schema === bundled.schema && saved.date > bundled.date) return saved
    }
  } catch {
    // Fall through: the bundled copy always works.
  }
  return bundled
}

type DataState = {
  data: Dataset
  substances: Substance[]
  byId: Map<string, Substance>
  /** Checks TripSit for newer data. Only ever runs when the person asks. */
  update: () => Promise<"updated" | "current">
}

const DataContext = createContext<DataState | null>(null)

export function DataProvider({ children }: { children: ReactNode }) {
  const [data, setData] = useState(loadDataset)

  const value = useMemo<DataState>(() => {
    const substances = [...data.groups, ...data.drugs.map(toSubstance)].sort((a, b) =>
      a.name.localeCompare(b.name, "en", { numeric: true })
    )
    return {
      data,
      substances,
      byId: new Map(substances.map(s => [s.id, s])),
      update: async () => {
        const next = await downloadDataset()
        if (next.commit === data.commit) return "current"
        await savedFile().write(JSON.stringify(next))
        setData(next)
        return "updated"
      },
    }
  }, [data])

  return <DataContext value={value}>{children}</DataContext>
}

export function useData() {
  const state = use(DataContext)
  if (!state) throw new Error("useData needs DataProvider")
  return state
}
