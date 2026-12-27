import { MaterialCommunityIcons } from "@expo/vector-icons"
import { useMemo, useState, type ReactElement } from "react"
import { FlatList, Pressable, StyleSheet, Text, TextInput, View } from "react-native"
import { Body } from "./ui"
import type { Substance } from "@/lib/combos"
import { search } from "@/lib/search"
import { useColors } from "@/lib/theme"

type Props = {
  items: Substance[]
  onPick: (s: Substance) => void
  autoFocus?: boolean
  header?: ReactElement
  bottomInset?: number
}

function describe({ drug }: Substance, alias?: string) {
  if (alias) return `Also called ${alias}`
  if (!drug) return "Drug class"
  return drug.categories
    .filter(name => name !== "common" && name !== "tentative")
    .map(name => name.replace("-", " "))
    .join(", ")
}

/** Search box plus results, shared by the drug list and the combination picker. */
export function SubstanceList({ items, onPick, autoFocus, header, bottomInset = 0 }: Props) {
  const c = useColors()
  const [text, setText] = useState("")
  const matches = useMemo(() => search(items, text), [items, text])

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
      <FlatList
        data={matches}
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
  row: { minHeight: 64, paddingVertical: 10, flexDirection: "row", alignItems: "center", gap: 8 },
  name: { fontSize: 18, fontWeight: "600" },
  detail: { fontSize: 15, lineHeight: 21 },
  empty: { paddingVertical: 20 },
})
