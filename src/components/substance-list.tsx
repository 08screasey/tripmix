import { MaterialCommunityIcons } from "@expo/vector-icons"
import { useMemo, useState, type ReactElement } from "react"
import { Pressable, SectionList, StyleSheet, Text, TextInput, View } from "react-native"
import { Body, Title } from "./ui"
import type { Substance } from "@/lib/combos"
import { tagLabel } from "@/lib/format"
import { CLASS_EXAMPLES } from "@/lib/classes"
import { MOST_USED } from "@/lib/most-used"
import { search, type Match } from "@/lib/search"
import { useColors } from "@/lib/theme"

type Props = {
  drugs: Substance[]
  /** Classes such as MAOIs, for someone who doesn't know the exact drug. */
  classes?: Substance[]
  /** Candidates for the most commonly used section, which can include a class. */
  common: Substance[]
  onPick: (s: Substance) => void
  header?: ReactElement
  bottomInset?: number
  /** What tapping a row does, shown as its icon. */
  icon?: "chevron-right" | "plus"
  /** Heading for the full list below them. */
  allTitle?: string
}

type ListSection = { key: string; title?: string; detail?: string; data: Match[] }

function describe({ id, drug }: Substance, alias?: string) {
  if (alias) return `Also called ${alias}`
  if (!drug) return CLASS_EXAMPLES[id]?.join(", ") ?? ""
  return drug.categories
    .filter(name => name !== "common" && name !== "tentative")
    .map(tagLabel)
    .map((name, i) => (i === 0 || name === "SSRI" ? name : name.toLowerCase()))
    .join(", ")
}

/** Search box plus results, shared by the drug list and the combination picker. */
export function SubstanceList({ drugs, classes, common, onPick, header, bottomInset = 0, icon = "chevron-right", allTitle = "All drugs" }: Props) {
  const c = useColors()
  const [text, setText] = useState("")
  const sections = useMemo<ListSection[]>(() => {
    if (text.trim()) {
      const found = search([...(classes ?? []), ...drugs], text)
      return found.length ? [{ key: "found", data: found }] : []
    }
    const plain = (list: Substance[]) => list.map(substance => ({ substance }))
    const used = MOST_USED.flatMap(id => common.find(s => s.id === id) ?? [])
    return [
      { key: "used", title: "Most commonly used", detail: "Order from the Global Drug Survey 2021, 22 countries", data: plain(used) },
      { key: "classes", title: "Drug classes", detail: "For when you don't know the exact drug", data: plain(classes ?? []) },
      { key: "all", title: allTitle, data: plain(drugs) },
    ].filter(s => s.data.length)
  }, [drugs, classes, common, text, allTitle])

  return (
    <View style={styles.fill}>
      <View style={[styles.search, { backgroundColor: c.surface, borderColor: c.line }]}>
        <MaterialCommunityIcons name="magnify" size={22} color={c.muted} />
        <TextInput
          value={text}
          onChangeText={setText}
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
            <View style={[styles.heading, section !== sections[0] && styles.laterHeading]}>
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
            accessibilityLabel={[substance.name, describe(substance, alias)].filter(Boolean).join(", ")}
            onPress={() => onPick(substance)}
            style={({ pressed }) => [styles.row, pressed && { opacity: 0.6 }]}
          >
            <View style={styles.fill}>
              <Text style={[styles.name, { color: c.text }]}>{substance.name}</Text>
              {describe(substance, alias) !== "" && (
                <Text numberOfLines={1} style={[styles.detail, { color: c.muted }]}>
                  {describe(substance, alias)}
                </Text>
              )}
            </View>
            <MaterialCommunityIcons name={icon} size={22} color={c.muted} />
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
