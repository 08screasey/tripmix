import { MaterialCommunityIcons } from "@expo/vector-icons"
import { router } from "expo-router"
import { Pressable, ScrollView, StyleSheet, Text, View } from "react-native"
import { ComboCard } from "@/components/combo-card"
import { Attribution, Body, Button, Title } from "@/components/ui"
import { compareAll, ratedAsClass } from "@/lib/combos"
import { tidy } from "@/lib/format"
import { useColors } from "@/lib/theme"
import { useData } from "@/state/data"
import { MAX_MIX, useMix } from "@/state/mix"

export default function Combine() {
  const c = useColors()
  const { data, substances, byId } = useData()
  const { ids, add, remove, clear } = useMix()
  const chosen = ids.flatMap(id => byId.get(id) ?? [])
  const combos = compareAll(data, chosen)
  // Everything with its own row on TripSit's chart, as one-tap shortcuts.
  const onChart = substances.filter(s => s.chartKey && !ratedAsClass(s) && !ids.includes(s.id))
  const warnings = chosen.flatMap(s =>
    (s.drug?.warnings ?? []).filter(w => w.label !== "Note" && w.label !== "Advice").map(w => ({ ...w, name: s.name, key: `${s.id}${w.label}` }))
  )

  return (
    <ScrollView contentContainerStyle={styles.page}>
      <View style={styles.intro}>
        <Title size={32}>Check a combination</Title>
        {chosen.length === 0 && (
          <Body muted>
            Add two or more drugs, including medicines and alcohol, to see how TripSit rates each pair. It all works with no
            signal.
          </Body>
        )}
      </View>

      {chosen.length > 0 && (
        <View style={styles.chosen}>
          {chosen.map(s => (
            <View key={s.id} style={[styles.item, { backgroundColor: c.surface }]}>
              <Pressable
                accessibilityRole="button"
                accessibilityHint={s.drug ? "Opens the factsheet" : undefined}
                disabled={!s.drug}
                onPress={() => router.push({ pathname: "/drug/[id]", params: { id: s.id } })}
                style={styles.itemName}
              >
                <Text style={[styles.name, { color: c.text }]}>{s.name}</Text>
                {s.drug && <Text style={{ color: c.link, fontSize: 15 }}>View factsheet</Text>}
              </Pressable>
              <Pressable
                accessibilityRole="button"
                accessibilityLabel={`Remove ${s.name}`}
                onPress={() => remove(s.id)}
                style={styles.remove}
              >
                <MaterialCommunityIcons name="close" size={22} color={c.muted} />
              </Pressable>
            </View>
          ))}
        </View>
      )}

      {chosen.length < MAX_MIX && (
        <Button
          icon="plus"
          label={chosen.length === 0 ? "Add a drug" : chosen.length === 1 ? "Add a drug to combine it with" : "Add another drug"}
          quiet={chosen.length > 1}
          onPress={() => router.push("/pick")}
        />
      )}

      {chosen.length < 2 && (
        <View style={styles.shortcuts}>
          <Title size={22}>On TripSit&apos;s chart</Title>
          <View style={styles.chips}>
            {onChart.map(s => (
              <Pressable
                key={s.id}
                accessibilityRole="button"
                accessibilityLabel={`Add ${s.name}`}
                onPress={() => add(s.id)}
                style={({ pressed }) => [styles.chip, { backgroundColor: c.raised, opacity: pressed ? 0.6 : 1 }]}
              >
                <Text style={[styles.chipText, { color: c.text }]}>{s.name}</Text>
              </Pressable>
            ))}
          </View>
        </View>
      )}

      {combos.map(combo => (
        <ComboCard key={`${combo.a.id}|${combo.b.id}`} combo={combo} data={data} />
      ))}

      {combos.length > 1 && (
        <Body muted>
          TripSit rates two drugs at a time. Taking three or more together can carry risks that no single pair shows.
        </Body>
      )}

      {combos.length > 0 && warnings.length > 0 && (
        <View style={[styles.warnings, { borderColor: c.line }]}>
          <Title size={22}>Also on the factsheets</Title>
          {warnings.map(w => (
            <Body key={w.key}>
              <Text style={styles.bold}>
                {w.name}, {w.label.toLowerCase()}:{" "}
              </Text>
              {tidy(w.text)}
            </Body>
          ))}
        </View>
      )}

      {chosen.length > 0 && <Button label="Clear all" quiet onPress={clear} />}
      {combos.length > 0 && (
        <Attribution url="https://wiki.tripsit.me/wiki/Drug_combinations" label="TripSit drug combinations" />
      )}
    </ScrollView>
  )
}

const styles = StyleSheet.create({
  page: { padding: 16, paddingTop: 20, paddingBottom: 40, gap: 16 },
  intro: { gap: 8 },
  chosen: { gap: 8 },
  item: { borderRadius: 14, flexDirection: "row", alignItems: "stretch" },
  itemName: { flex: 1, minHeight: 60, paddingVertical: 10, paddingLeft: 16, justifyContent: "center" },
  name: { fontSize: 19, fontWeight: "600" },
  remove: { width: 56, alignItems: "center", justifyContent: "center" },
  warnings: { borderWidth: 1, borderRadius: 14, padding: 16, gap: 10 },
  bold: { fontWeight: "700" },
  shortcuts: { gap: 12, marginTop: 8 },
  chips: { flexDirection: "row", flexWrap: "wrap", gap: 8 },
  chip: { minHeight: 44, borderRadius: 22, paddingHorizontal: 16, justifyContent: "center" },
  chipText: { fontSize: 16, fontWeight: "600" },
})
