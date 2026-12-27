import { MaterialCommunityIcons } from "@expo/vector-icons"
import { use, useState } from "react"
import { Pressable, ScrollView, StyleSheet, View } from "react-native"
import { Body, Button, Panel, Section } from "@/components/ui"
import { ThemeContext, THEMES, useColors, type ThemeName } from "@/lib/theme"
import { useData } from "@/state/data"

const MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"]
const formatDate = (iso: string) => {
  const d = new Date(iso)
  return `${d.getUTCDate()} ${MONTHS[d.getUTCMonth()]} ${d.getUTCFullYear()}`
}

export default function Settings() {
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

      <Section title="Drug information">
        <Panel>
          <Body>
            {data.drugs.length} drugs and {Object.keys(data.pairs).length} rated combinations, stored on this phone.
          </Body>
          <Button label={busy ? "Checking TripSit" : "Check for new data"} icon="refresh" quiet disabled={busy} onPress={check} />
          <Body muted style={styles.updated}>Last updated {formatDate(data.date)}</Body>
          {message && <Body>{message}</Body>}
        </Panel>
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
                { backgroundColor: c.surface, borderColor: chosen ? c.text : c.edge, opacity: pressed ? 0.75 : 1 },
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
  page: { padding: 16, paddingTop: 24, paddingBottom: 40, gap: 32 },
  updated: { textAlign: "center", fontSize: 15, lineHeight: 21 },
  themes: { gap: 8 },
  theme: { borderRadius: 14, borderWidth: 2, padding: 12, flexDirection: "row", alignItems: "center", gap: 14 },
  swatch: { width: 52, height: 40, borderRadius: 8, borderWidth: 1, flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 6 },
  dot: { width: 12, height: 12, borderRadius: 6 },
  themeText: { flex: 1 },
  themeLabel: { fontWeight: "600" },
  themeDetail: { fontSize: 15, lineHeight: 21 },
})
