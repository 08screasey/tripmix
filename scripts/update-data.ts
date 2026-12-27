/** Refreshes the data bundled with the app: npm run update-data */
import { writeFileSync } from "node:fs"
import { join } from "node:path"
import { downloadDataset } from "../src/data/source"

async function main() {
  const data = await downloadDataset()
  writeFileSync(join(__dirname, "../assets/data/tripsit.json"), JSON.stringify(data) + "\n")

  const doses = data.drugs.filter(d => d.dose)
  console.log(`TripSit/drugs ${data.commit.slice(0, 7)} (${data.date})`)
  console.log(`${data.drugs.length} drugs, ${data.groups.length} groups, ${Object.keys(data.pairs).length} rated pairs`)
  console.log(`${doses.filter(d => d.dose?.table).length} dose tables, ${doses.filter(d => d.dose?.text).length} shown as written`)
  const conflicts = doses.filter(d => d.dose?.conflict)
  console.log(`${conflicts.length} drugs where TripSit's two dose records disagree: ${conflicts.map(d => d.id).join(", ")}`)
}

main().catch(error => {
  console.error(error)
  process.exit(1)
})
