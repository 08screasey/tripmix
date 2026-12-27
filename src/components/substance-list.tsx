import { MaterialCommunityIcons } from "@expo/vector-icons"
import { useMemo, useState, type ReactElement } from "react"
import { Pressable, SectionList, StyleSheet, Text, TextInput, View } from "react-native"
import { Body, Title } from "./ui"
import type { Substance } from "@/lib/combos"
import { MOST_USED } from "@/lib/most-used"
import { search, type Match } from "@/lib/search"
import { useColors } from "@/lib/theme"

type Props = {
  items: Substance[]
  onPick: (s: Substance) => void
  autoFocus?: boolean
  header?: ReactElement
  bottomInset?: number
  /** Puts the most commonly used drugs first, above the full list. */
  showMostUsed?: boolean
  /** Heading for the full list below them. */
  allTitle?: string
}

type ListSection = { key: string; title?: string; detail?: string; data: Match[] }

function describe({ drug }: Substance, alias?: string) {
  if (alias) return `Also called ${alias}`
  if (!drug) return "Drug class"
  return drug.categories
    .filter(name => name !== "common" && name !== "tentative")
    .map(name => name.replace("-", " "))
    .join(", ")
}

/** Search box plus results, shared by the drug list and the combination picker. */
export function SubstanceList({ items, onPick, autoFocus, header, bottomInset = 0, showMostUsed, allTitle = "All drugs" }: Props) {
  const c = useColors()
  const [text, setText] = useState("")
  const sections = useMemo<ListSection[]>(() => {
    const all = search(items, text)
    if (text.trim() || !showMostUsed) return all.length ? [{ key: "all", data: all }] : []
    const used = MOST_USED.flatMap(id => all.find(m => m.substance.id === id) ?? [])
    return [
      { key: "used", title: "Most commonly used", detail: "Order from the Global Drug Survey 2021, 22 countries", data: used },
      { key: "all", title: allTitle, data: all },
    ].filter(s => s.data.length)
  }, [items, text, showMostUsed, allTitle])

  return (
    <View style={styles.fill}>
      <View style={[styles.search, { backgroundColor: c.surface, borderColor: c.line }]}>
        <MaterialCommunityIcons name="magnify" size={22} color={c.muted} />
        <TextInput
          value={text}
          onChangeText={setText}
          autoFocus={autoFocus}
          autoCorrect={false}
          autoCapitalize="none"
          autoComplete="off"
          spellCheck={false}
          returnKeyType="search"
          placeholder="Name or street name"
          placeholderTextColor={c.muted}
          accessibilityLabel="Search drugs by name or street name"
          style={[styles.input, { color: c.text }]}
        />
        {text !== "" && (
          <Pressable accessibilityRole="button" accessibilityLabel="Clear search" hitSlop={12} onPress={() => setText("")}>
            <MaterialCommunityIcons name="close-circle" size={22} color={c.muted} />
          </Pressable>
        )}
      </View>
      {header}
      <SectionList
        sections={sections}
        stickySectionHeadersEnabled={false}
        renderSectionHeader={({ section }) =>
          section.title ? (
            <View style={[styles.heading, section.key === "all" && styles.laterHeading]}>
              <Title size={22}>{section.title}</Title>
              {section.detail && <Text style={[styles.detail, { color: c.muted }]}>{section.detail}</Text>}
            </View>
          ) : null
        }
        keyExtractor={m => m.substance.id}
        keyboardShouldPersistTaps="handled"
        keyboardDismissMode="on-drag"
        initialNumToRender={16}
        contentContainerStyle={{ paddingHorizontal: 16, paddingBottom: bottomInset + 24 }}
        ItemSeparatorComponent={() => <View style={{ height: StyleSheet.hairlineWidth, backgroundColor: c.line }} />}
        ListEmptyComponent={
          <Body muted style={styles.empty}>
            TripSit has nothing under that name. Check the spelling or try another name for it. A missing entry does not
            mean it is safe.
          </Body>
        }
        renderItem={({ item: { substance, alias } }) => (
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={`${substance.name}, ${describe(substance, alias)}`}
            onPress={() => onPick(substance)}
            style={({ pressed }) => [styles.row, pressed && { opacity: 0.6 }]}
          >
            <View style={styles.fill}>
              <Text style={[styles.name, { color: c.text }]}>{substance.name}</Text>
              <Text numberOfLines={1} style={[styles.detail, { color: c.muted }]}>
                {describe(substance, alias)}
              </Text>
            </View>
            <MaterialCommunityIcons name="chevron-right" size={22} color={c.muted} />
          </Pressable>
        )}
      />
    </View>
  )
}

const styles = StyleSheet.create({
  fill: { flex: 1 },
  search: {
    margin: 16,
    marginBottom: 12,
    paddingHorizontal: 14,
    minHeight: 52,
    borderRadius: 14,
    borderWidth: 1,
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
  },
  input: { flex: 1, fontSize: 18, paddingVertical: 12 },
  heading: { paddingTop: 8, paddingBottom: 6 },
  laterHeading: { paddingTop: 32 },
  row: { minHeight: 64, paddingVertical: 10, flexDirection: "row", alignItems: "center", gap: 8 },
  name: { fontSize: 18, fontWeight: "600" },
  detail: { fontSize: 15, lineHeight: 21 },
  empty: { paddingVertical: 20 },
})
