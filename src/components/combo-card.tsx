import { useState } from "react"
import { Pressable, StyleSheet, Text, View } from "react-native"
import { Body, RatingBand, WebLink } from "./ui"
import type { Dataset } from "@/data/types"
import { ratedAsClass, type Comparison, type Substance } from "@/lib/combos"
import { tidy } from "@/lib/format"
import { useColors } from "@/lib/theme"

function missingText({ a, b, missing }: Comparison, names: Record<string, string>) {
  if (missing === "same-row") {
    return `TripSit's chart covers both of these under ${names[a.chartKey!]}, so it has no rating for taking them together.`
  }
  if (missing === "no-pair") return "TripSit's chart covers both of these, but has no rating for this pair."
  const off = [a, b].filter(s => !s.chartKey).map(s => s.name)
  return `TripSit's combination chart does not cover ${off.join(" or ")}.`
}

export function ComboCard({ combo, data }: { combo: Comparison; data: Dataset }) {
  const c = useColors()
  const [open, setOpen] = useState(false)
  const { a, b, pair } = combo
  const classes = pair ? [a, b].filter(ratedAsClass) : []
  const classNote = (s: Substance) => `${s.name} is covered by TripSit's ${data.chartNames[s.chartKey!]} rating.`

  return (
    <View style={[styles.card, { backgroundColor: c.surface, borderColor: c.edge }]}>
      <RatingBand rating={pair?.status ?? "Not rated"}>{`${a.name} + ${b.name}`}</RatingBand>
      <View style={styles.content}>
        {pair ? (
          <>
            {pair.note && <Body>{tidy(pair.note)}</Body>}
            <Body muted={Boolean(pair.note)}>{data.definitions[pair.status]}</Body>
            {classes.map(s => (
              <Body key={s.id} muted>
                {classNote(s)}
              </Body>
            ))}
          </>
        ) : (
          <>
            <Body>{missingText(combo, data.chartNames)}</Body>
            <Body style={styles.strong}>Not rated does not mean safe.</Body>
          </>
        )}
        {pair?.sources && (
          <>
            <Pressable
              accessibilityRole="button"
              accessibilityState={{ expanded: open }}
              onPress={() => setOpen(!open)}
              style={styles.toggle}
            >
              <Text style={[styles.toggleText, { color: c.link }]}>
                {open ? "Hide studies" : `Show studies (${pair.sources.length})`}
              </Text>
            </Pressable>
            {open &&
              pair.sources.map((s, i) =>
                s.url ? <WebLink key={i} label={s.title} url={s.url} /> : <Body key={i}>{s.title}</Body>
              )}
          </>
        )}
      </View>
    </View>
  )
}

const styles = StyleSheet.create({
  card: { borderRadius: 14, borderWidth: 1, overflow: "hidden" },
  content: { padding: 16, gap: 10 },
  strong: { fontWeight: "700" },
  toggle: { minHeight: 44, justifyContent: "center" },
  toggleText: { fontSize: 17, fontWeight: "600" },
})
