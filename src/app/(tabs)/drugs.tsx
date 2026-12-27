import { router } from "expo-router"
import { useMemo, useState } from "react"
import { Pressable, ScrollView, StyleSheet, Text } from "react-native"
import { SubstanceList } from "@/components/substance-list"
import { useColors } from "@/lib/theme"
import { useData } from "@/state/data"

const FILTERS = [
  "common",
  "stimulant",
  "depressant",
  "psychedelic",
  "empathogen",
  "dissociative",
  "opioid",
  "benzodiazepine",
  "deliriant",
  "nootropic",
]

export default function Drugs() {
  const c = useColors()
  const { substances } = useData()
  const [filter, setFilter] = useState<string>()
  const items = useMemo(
    () => substances.filter(s => s.drug && (!filter || s.drug.categories.includes(filter))),
    [substances, filter]
  )

  return (
    <SubstanceList
      items={items}
      showMostUsed={!filter || filter === "common"}
      allTitle={filter ? "All common drugs" : "All drugs"}
      onPick={s => router.push({ pathname: "/drug/[id]", params: { id: s.id } })}
      header={
        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.bar} contentContainerStyle={styles.filters}>
          {FILTERS.map(name => {
            const on = name === filter
            return (
              <Pressable
                key={name}
                accessibilityRole="button"
                accessibilityState={{ selected: on }}
                hitSlop={4}
                onPress={() => setFilter(on ? undefined : name)}
                style={[styles.chip, { backgroundColor: on ? c.action : c.raised }]}
              >
                <Text style={[styles.chipText, { color: on ? c.onAction : c.text }]}>
                  {name[0].toUpperCase() + name.slice(1)}
                </Text>
              </Pressable>
            )
          })}
        </ScrollView>
      }
    />
  )
}

const styles = StyleSheet.create({
  bar: { flexGrow: 0, flexShrink: 0, marginBottom: 8 },
  filters: { paddingHorizontal: 16, gap: 8 },
  chip: { minHeight: 40, borderRadius: 20, paddingHorizontal: 16, justifyContent: "center" },
  chipText: { fontSize: 15, fontWeight: "600" },
})
