import { MaterialCommunityIcons } from "@expo/vector-icons"
import { router, Stack, useLocalSearchParams } from "expo-router"
import { Platform, Pressable, ScrollView, StyleSheet, Text, View } from "react-native"
import { useSafeAreaInsets } from "react-native-safe-area-context"
import { Attribution, Body, Button, Panel, Section, Title } from "@/components/ui"
import type { Dose } from "@/data/types"
import { ratingsFor } from "@/lib/combos"
import { tagLabel, tidy } from "@/lib/format"
import { useColors, useRatings, type Rating } from "@/lib/theme"
import { useData } from "@/state/data"
import { MAX_MIX, useMix } from "@/state/mix"

export default function DrugScreen() {
  const { id } = useLocalSearchParams<{ id: string }>()
  const c = useColors()
  const { bottom } = useSafeAreaInsets()
  const { data, byId } = useData()
  const { ids, add } = useMix()
  const drug = byId.get(id)?.drug

  if (!drug) {
    return (
      <View style={styles.page}>
        <Body>This drug is not in TripSit&apos;s current list.</Body>
      </View>
    )
  }

  const ratings = drug.chartKey ? ratingsFor(data, drug.chartKey) : undefined
  const asClass = drug.chartKey && drug.chartKey !== drug.id ? data.chartNames[drug.chartKey] : undefined
  const chosen = ids.includes(drug.id)

  return (
    <ScrollView contentContainerStyle={[styles.page, { paddingBottom: (Platform.OS === "ios" ? bottom : 0) + 32 }]}>
      <Stack.Screen options={{ title: drug.name }} />

      <View style={styles.head}>
        <Title size={38}>{drug.name}</Title>
        {drug.aliases.length > 0 && <Body muted>Also called {drug.aliases.join(", ")}</Body>}
        {drug.categories.length > 0 && (
          <View style={styles.tags}>
            {drug.categories.map(tag => (
              <Pressable
                key={tag}
                accessibilityRole="button"
                accessibilityLabel={tagLabel(tag)}
                accessibilityHint="Shows every drug with this tag"
                hitSlop={4}
                onPress={() => router.dismissTo({ pathname: "/drugs", params: { tag, tap: Date.now() } })}
                style={({ pressed }) => [styles.tag, { backgroundColor: c.raised }, pressed && { opacity: 0.6 }]}
              >
                <Text style={[styles.tagText, { color: c.text }]}>{tagLabel(tag)}</Text>
              </Pressable>
            ))}
          </View>
        )}
        <Body style={styles.summary}>{drug.summary ? tidy(drug.summary) : "TripSit has no summary for this drug."}</Body>
      </View>

      {drug.warnings.length > 0 && (
        <View style={[styles.warnings, { borderColor: c.text }]}>
          {drug.warnings.map(w => (
            <View key={w.label} style={styles.warning}>
              <Title size={20}>{w.label}</Title>
              <Body>{tidy(w.text)}</Body>
            </View>
          ))}
        </View>
      )}

      <Button
        icon={chosen ? "check" : "plus"}
        label={chosen ? "In your combination" : "Check a combination"}
        disabled={!chosen && ids.length >= MAX_MIX}
        onPress={() => {
          add(drug.id)
          router.dismissTo("/")
        }}
      />

      <Section title="Combinations">
        {ratings ? (
          <>
            {asClass && <Body muted>TripSit rates {drug.name} as part of {asClass}.</Body>}
            {ratings.rated.map(({ status, names }) => (
              <RatingRow key={status} rating={status} names={names} />
            ))}
            {ratings.unrated.length > 0 && <RatingRow rating="Not rated" names={ratings.unrated} />}
          </>
        ) : (
          <Body>
            TripSit&apos;s combination chart does not cover {drug.name}. That does not mean it is safe to combine.
          </Body>
        )}
      </Section>

      <Section title="Dose">
        {drug.dose ? <DoseView dose={drug.dose} /> : <Body>TripSit has no dose information for this drug.</Body>}
      </Section>

      <Section title="Timing">
        {drug.timing.length ? (
          <Panel>
            {drug.timing.map(({ label, lines }) => (
              <View key={label} style={styles.fact}>
                <Body muted style={styles.factLabel}>
                  {label}
                </Body>
                <View style={styles.factText}>
                  {lines.map(line => (
                    <Body key={line}>{tidy(line)}</Body>
                  ))}
                </View>
              </View>
            ))}
          </Panel>
        ) : (
          <Body>TripSit has no timing information for this drug.</Body>
        )}
      </Section>

      {drug.effects && (
        <Section title="Effects">
          <Panel>
            <Body>{tidy(drug.effects)}</Body>
          </Panel>
        </Section>
      )}

      {drug.facts.map(({ label, text }) => (
        <Section key={label} title={label}>
          <Panel>
            {text.split("|").map(line => (
              <Body key={line}>{tidy(line.trim())}</Body>
            ))}
          </Panel>
        </Section>
      ))}

      {drug.sources.length > 0 && (
        <Section title="Studies">
          <Panel>
            {drug.sources.map(source => (
              <Body key={source} muted style={styles.source}>
                {source}
              </Body>
            ))}
          </Panel>
        </Section>
      )}

      <Attribution
        url={`https://tripsit.me/factsheets/${encodeURIComponent(drug.id)}`}
        label={`${drug.name} on TripSit`}
      />
    </ScrollView>
  )
}

function RatingRow({ rating, names }: { rating: Rating; names: string[] }) {
  const c = useColors()
  const { bg, fg, icon } = useRatings()[rating]
  return (
    <View style={[styles.ratingRow, { backgroundColor: c.surface, borderColor: c.edge }]}>
      <View style={[styles.ratingIcon, { backgroundColor: bg }]}>
        <MaterialCommunityIcons name={icon} size={28} color={fg} />
      </View>
      <View style={styles.ratingText}>
        <Title size={20}>{rating}</Title>
        <Body>{names.join(", ")}</Body>
      </View>
    </View>
  )
}

function DoseView({ dose }: { dose: Dose }) {
  const c = useColors()
  return (
    <>
      {dose.conflict && (
        <Body style={styles.bold}>
          TripSit holds two dose records for this drug and they do not match. This is its written one. Treat it with extra
          caution.
        </Body>
      )}
      {dose.table?.map(({ route, rows }, i) => (
        <Panel key={i}>
          <Title size={20}>{route?.replace(/insufflated/i, "$& (snorted)") ?? "Route not stated"}</Title>
          {rows.map(({ tier, amount }, j) => (
            <View key={j} style={[styles.doseRow, { borderColor: c.line }]}>
              <Body>{tier}</Body>
              <Body style={styles.amount}>{tidy(amount)}</Body>
            </View>
          ))}
        </Panel>
      ))}
      {dose.text?.map(line => (
        <Panel key={line}>
          <Body>{tidy(line)}</Body>
        </Panel>
      ))}
      {dose.notes?.map(note => <Body key={note}>{tidy(note)}</Body>)}
    </>
  )
}

const styles = StyleSheet.create({
  page: { padding: 16, paddingTop: 24, gap: 32 },
  head: { gap: 12 },
  summary: { marginTop: 4 },
  tags: { flexDirection: "row", flexWrap: "wrap", gap: 8 },
  tag: { minHeight: 40, borderRadius: 20, paddingHorizontal: 16, justifyContent: "center" },
  tagText: { fontSize: 15, fontWeight: "600" },
  warnings: { borderWidth: 2, borderRadius: 14, padding: 16, gap: 16 },
  warning: { gap: 4 },
  bold: { fontWeight: "700" },
  fact: { flexDirection: "row", flexWrap: "wrap", columnGap: 12 },
  factLabel: { width: 110 },
  factText: { flex: 1, minWidth: 160 },
  ratingRow: { borderRadius: 14, borderWidth: 1, flexDirection: "row", overflow: "hidden" },
  ratingIcon: { width: 56, alignItems: "center", justifyContent: "center" },
  ratingText: { flex: 1, paddingHorizontal: 16, paddingVertical: 14, gap: 4 },
  doseRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    gap: 16,
    borderTopWidth: StyleSheet.hairlineWidth,
    paddingTop: 10,
  },
  amount: { fontWeight: "700", fontVariant: ["tabular-nums"], flexShrink: 1, textAlign: "right" },
  source: { fontSize: 15, lineHeight: 21 },
})
