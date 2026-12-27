import { useState } from "react"
import { ScrollView, StyleSheet, View } from "react-native"
import { Body, Button, Panel, RatingBand, Section, WebLink } from "@/components/ui"
import { STATUSES } from "@/data/types"
import { useColors } from "@/lib/theme"
import { useData } from "@/state/data"

const MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"]
const formatDate = (iso: string) => {
  const d = new Date(iso)
  return `${d.getUTCDate()} ${MONTHS[d.getUTCMonth()]} ${d.getUTCFullYear()}`
}

export default function About() {
  const c = useColors()
  const { data, update } = useData()
  const [busy, setBusy] = useState(false)
  const [message, setMessage] = useState<string>()

  const check = async () => {
    setBusy(true)
    setMessage(undefined)
    try {
      const result = await update()
      setMessage(result === "updated" ? "Updated, and saved for offline use." : "You already have the latest data.")
    } catch {
      setMessage("Couldn't update. Your saved information still works. Try again when you have a connection.")
    } finally {
      setBusy(false)
    }
  }

  return (
    <ScrollView contentContainerStyle={styles.page}>
      <Section title="What the ratings mean">
        {STATUSES.map(status => (
          <View key={status} style={[styles.card, { backgroundColor: c.surface }]}>
            <RatingBand rating={status} />
            <Body style={styles.definition}>{data.definitions[status]}</Body>
          </View>
        ))}
        <View style={[styles.card, { backgroundColor: c.surface }]}>
          <RatingBand rating="Not rated" />
          <Body style={styles.definition}>TripSit has no rating for this pair. That does not mean it is safe.</Body>
        </View>
      </Section>

      <Section title="Your information">
        <Panel>
          <Body>
            {data.drugs.length} drugs and {Object.keys(data.pairs).length} rated combinations, stored on this phone. TripSit last
            changed this data on {formatDate(data.date)}.
          </Body>
          <Button label={busy ? "Checking TripSit" : "Check for new data"} icon="refresh" quiet disabled={busy} onPress={check} />
          {message && <Body>{message}</Body>}
        </Panel>
      </Section>

      <Section title="Privacy">
        <Body>
          TripMix has no accounts or tracking. What you look up is never saved or sent anywhere. The app only goes online when
          you check for new data or open a link.
        </Body>
      </Section>

      <Section title="Limits">
        <Body>
          This is a quick reference, not medical advice. Drugs are often not what they are sold as, so test them. A missing
          warning does not mean there is no danger.
        </Body>
      </Section>

      <Section title="Credits">
        <Body>
          All drug and combination information comes from TripSit&apos;s drug database. TripMix is made by Sam Creasey.
        </Body>
        <Body muted>
          Required Notice: Copyright TripSit (https://tripsit.me). Used for noncommercial purposes under the PolyForm
          Noncommercial License 1.0.0.
        </Body>
        <WebLink label="TripSit" url="https://tripsit.me" />
        <WebLink label="TripSit drug database" url="https://github.com/TripSit/drugs" />
        <WebLink label="Licence" url="https://polyformproject.org/licenses/noncommercial/1.0.0" />
      </Section>
    </ScrollView>
  )
}

const styles = StyleSheet.create({
  page: { padding: 16, paddingTop: 20, paddingBottom: 40, gap: 26 },
  card: { borderRadius: 14, overflow: "hidden" },
  definition: { padding: 16 },
})
