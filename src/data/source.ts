import { normalise, type RawData } from "./normalise"
import type { Dataset } from "./types"

const REPO = "TripSit/drugs"

async function getJson<T>(url: string): Promise<T> {
  const response = await fetch(url)
  if (!response.ok) throw new Error(`${response.status} from ${new URL(url).hostname}`)
  return (await response.json()) as T
}

/** Downloads TripSit's current data. All files come from the same commit. */
export async function downloadDataset(): Promise<Dataset> {
  const head = await getJson<{ sha: string; commit: { committer: { date: string } } }>(
    `https://api.github.com/repos/${REPO}/commits/main`
  )
  const file = <T>(name: string) => getJson<T>(`https://raw.githubusercontent.com/${REPO}/${head.sha}/${name}`)
  const [drugs, combos, definitions] = await Promise.all([
    file<RawData["drugs"]>("drugs.json"),
    file<RawData["combos"]>("combos.json"),
    file<RawData["definitions"]>("combo_definitions.json"),
  ])
  return normalise({ drugs, combos, definitions }, head.sha, head.commit.committer.date)
}
