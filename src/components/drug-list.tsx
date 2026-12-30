import { router } from "expo-router"
import { useMemo, useState } from "react"
import { Pressable, ScrollView, StyleSheet, Text } from "react-native"
import { SubstanceList } from "./substance-list"
import type { Substance } from "@/lib/combos"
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

type Props = {
  /** A tag that is already selected. */
  startTag?: string
  bottomInset?: number
  /** Choosing for a combination: offers classes too, and leaves out what is already chosen. */
  picking?: { chosen: string[]; onPick: (s: Substance) => void }
}

// The survey counts benzodiazepines as one, so that row opens the drugs with this tag.
const CLASS_TAGS: Record<string, string> = { "group:benzodiazepines": "benzodiazepine" }

function open(s: Substance) {
  if (s.drug) router.push({ pathname: "/drug/[id]", params: { id: s.id } })
  else router.push({ pathname: "/tag/[tag]", params: { tag: CLASS_TAGS[s.id] } })
}

/** The list behind both Drugs and Add a drug: search, tags, most commonly used, then everything. */
export function DrugList({ startTag, bottomInset, picking }: Props) {
  const c = useColors()
  const { substances } = useData()
  const [filter, setFilter] = useState(startTag)
  // The tag someone arrived with comes first, so it can be seen without scrolling.
  // Once they press any tag, all of them go to their usual places.
  const [first, setFirst] = useState(startTag)
  const known = !startTag || FILTERS.includes(startTag) ? FILTERS : [...FILTERS, startTag]
  const filters = first ? [first, ...known.filter(name => name !== first)] : known
  const chosen = picking?.chosen
  const { drugs, classes, common } = useMemo(() => {
    const free = substances.filter(s => !chosen?.includes(s.id))
    const drugs = free.filter(s => s.drug && (!filter || s.drug.categories.includes(filter)))
    // TripSit doesn't tag classes, so they only appear when the list isn't narrowed down.
    const classes = filter ? [] : free.filter(s => !s.drug)
    const listed = !filter || filter === "common" ? free.filter(s => s.id in CLASS_TAGS) : []
    return { drugs, classes, common: [...drugs, ...listed] }
  }, [substances, filter, chosen])

  return (
    <SubstanceList
      drugs={drugs}
      classes={picking ? classes : undefined}
      common={common}
      icon={picking ? "plus" : undefined}
      bottomInset={bottomInset}
      allTitle={filter ? `All drugs tagged “${tagLabel(filter)}”` : "All drugs"}
      onPick={picking?.onPick ?? open}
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
                onPress={() => {
                  setFilter(on ? undefined : name)
                  setFirst(undefined)
                }}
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
