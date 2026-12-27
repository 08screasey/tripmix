import { MaterialCommunityIcons } from "@expo/vector-icons"
import { use, useState } from "react"
import { Pressable, ScrollView, StyleSheet, View } from "react-native"
import { Body, Button, Panel, RatingBand, Section, WebLink } from "@/components/ui"
import { STATUSES } from "@/data/types"
import { ThemeContext, THEMES, useColors, type ThemeName } from "@/lib/theme"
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
      <ThemePicker />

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

function ThemePicker() {
  const c = useColors()
  const { name, choose } = use(ThemeContext)
  return (
    <Section title="Colours">
      <View accessibilityRole="radiogroup" style={styles.themes}>
        {(Object.keys(THEMES) as ThemeName[]).map(key => {
          const { label, detail, colors } = THEMES[key]
          const chosen = key === name
          return (
            <Pressable
              key={key}
              accessibilityRole="radio"
              accessibilityLabel={`${label}. ${detail}`}
              accessibilityState={{ checked: chosen }}
              onPress={() => choose(key)}
              style={({ pressed }) => [
                styles.theme,
                { backgroundColor: c.surface, borderColor: chosen ? c.text : c.surface, opacity: pressed ? 0.75 : 1 },
              ]}
            >
              <View style={[styles.swatch, { backgroundColor: colors.bg, borderColor: c.line }]}>
                <View style={[styles.dot, { backgroundColor: colors.text }]} />
                <View style={[styles.dot, { backgroundColor: colors.link }]} />
              </View>
              <View style={styles.themeText}>
                <Body style={styles.themeLabel}>{label}</Body>
                <Body muted style={styles.themeDetail}>
                  {detail}
                </Body>
              </View>
              <MaterialCommunityIcons
                name={chosen ? "radiobox-marked" : "radiobox-blank"}
                size={24}
                color={chosen ? c.text : c.muted}
              />
            </Pressable>
          )
        })}
      </View>
    </Section>
  )
}

const styles = StyleSheet.create({
  page: { padding: 16, paddingTop: 20, paddingBottom: 40, gap: 26 },
  card: { borderRadius: 14, overflow: "hidden" },
  definition: { padding: 16 },
  themes: { gap: 8 },
  theme: { borderRadius: 14, borderWidth: 2, padding: 12, flexDirection: "row", alignItems: "center", gap: 14 },
  swatch: { width: 52, height: 40, borderRadius: 8, borderWidth: 1, flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 6 },
  dot: { width: 12, height: 12, borderRadius: 6 },
  themeText: { flex: 1 },
  themeLabel: { fontWeight: "600" },
  themeDetail: { fontSize: 15, lineHeight: 21 },
})
