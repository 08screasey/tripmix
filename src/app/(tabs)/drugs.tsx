import { router, useLocalSearchParams } from "expo-router"
import { useMemo, useState } from "react"
import { Pressable, ScrollView, StyleSheet, Text } from "react-native"
import { SubstanceList } from "@/components/substance-list"
import { tagLabel } from "@/lib/format"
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

/** `tag` and `tap` come from a tag on a fact sheet. Each tap starts the list afresh, with no old search text. */
export default function Drugs() {
  const { tag, tap } = useLocalSearchParams<{ tag?: string; tap?: string }>()
  return <DrugList key={tap ?? ""} startTag={tag} />
}

function DrugList({ startTag }: { startTag?: string }) {
  const c = useColors()
  const { substances } = useData()
  const [filter, setFilter] = useState(startTag)
  // First, so it can be seen without scrolling, and because some tags have no button of their own.
  const filters = startTag ? [startTag, ...FILTERS.filter(name => name !== startTag)] : FILTERS
  const items = useMemo(
    () => substances.filter(s => s.drug && (!filter || s.drug.categories.includes(filter))),
    [substances, filter]
  )

  return (
    <SubstanceList
      items={items}
      showMostUsed
      allTitle={filter ? `All drugs tagged “${tagLabel(filter)}”` : "All drugs"}
      onPick={s => router.push({ pathname: "/drug/[id]", params: { id: s.id } })}
      header={
        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.bar} contentContainerStyle={styles.filters}>
          {filters.map(name => {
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
                  {tagLabel(name)}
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
