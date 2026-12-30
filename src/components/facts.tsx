import { MaterialCommunityIcons } from "@expo/vector-icons"
import { useState } from "react"
import { Pressable, StyleSheet, useWindowDimensions, View } from "react-native"
import { Body, Button, Panel } from "./ui"
import { tidy } from "@/lib/format"
import { readDetection, readList, readStudy } from "@/lib/lists"
import { openLink } from "@/lib/open-link"
import { useColors } from "@/lib/theme"

/** A label with one or more lines beside it. */
export function FactRow({ label, lines }: { label: string; lines: string[] }) {
  return (
    <View style={styles.row}>
      <Body muted style={styles.label}>
        {label}
      </Body>
      <View style={styles.lines}>
        {lines.map(line => (
          <Body key={line}>{tidy(line)}</Body>
        ))}
      </View>
    </View>
  )
}

/** Effects and symptoms as bullets, side by side when they are short enough. */
export function ListPanel({ text }: { text: string }) {
  const c = useColors()
  const { fontScale } = useWindowDimensions()
  const lists = readList(text)
  if (lists.length === 1 && lists[0].items.length === 1) {
    return (
      <Panel>
        <Body>{tidy(lists[0].items[0])}</Body>
      </Panel>
    )
  }
  return (
    <Panel>
      {lists.map(({ label, items }, i) => {
        const half = fontScale <= 1.2 && items.length > 3 && items.every(item => item.length <= 44)
        return (
          <View key={i} style={styles.list}>
            {label && <Body style={styles.bold}>{label}</Body>}
            <View style={styles.items}>
              {items.map((item, j) => (
                <View key={j} accessible accessibilityLabel={item} style={[styles.item, { width: half ? "50%" : "100%" }]}>
                  <View style={[styles.dot, { backgroundColor: c.muted }]} />
                  <Body style={styles.itemText}>{tidy(item)}</Body>
                </View>
              ))}
            </View>
          </View>
        )
      })}
    </Panel>
  )
}

/** How long a drug can be detected for, as a table when TripSit's text allows it. */
export function DetectionPanel({ text }: { text: string }) {
  const groups = readDetection(text)
  return (
    <Panel style={styles.groups}>
      {groups ? (
        groups.map(({ label, rows }, i) => (
          <View key={i} style={styles.list}>
            {label && <Body style={styles.bold}>{label}</Body>}
            {rows.map(row => (
              <FactRow key={row.label} label={row.label} lines={[row.value]} />
            ))}
          </View>
        ))
      ) : (
        <Body>{tidy(text)}</Body>
      )}
    </Panel>
  )
}

const FIRST = 5

export function Studies({ sources }: { sources: string[] }) {
  const c = useColors()
  const [all, setAll] = useState(false)
  // Within one or two of the limit, a button would save no space.
  const shown = all || sources.length <= FIRST + 2 ? sources : sources.slice(0, FIRST)
  return (
    <Panel style={styles.studies}>
      {shown.map((source, i) => {
        const { text, url, host } = readStudy(source)
        const line = i > 0 && { borderTopWidth: StyleSheet.hairlineWidth, borderColor: c.line }
        if (!url) {
          return (
            <View key={i} style={[styles.study, line]}>
              <Body style={styles.studyText}>{text}</Body>
            </View>
          )
        }
        return (
          <Pressable
            key={i}
            accessibilityRole="link"
            accessibilityLabel={host ? `${text}, ${host}` : text}
            accessibilityHint="Asks before opening your browser"
            onPress={() => openLink(url)}
            style={({ pressed }) => [styles.study, line, pressed && { opacity: 0.6 }]}
          >
            <View style={styles.lines}>
              <Body style={[styles.studyText, { color: c.link }]}>{text}</Body>
              {host && (
                <Body muted style={styles.studyText}>
                  {host}
                </Body>
              )}
            </View>
            <MaterialCommunityIcons name="open-in-new" size={18} color={c.link} style={styles.studyIcon} />
          </Pressable>
        )
      })}
      {shown.length < sources.length && (
        <Button quiet label={`Show all ${sources.length} studies`} onPress={() => setAll(true)} />
      )}
    </Panel>
  )
}

const styles = StyleSheet.create({
  row: { flexDirection: "row", flexWrap: "wrap", columnGap: 12 },
  label: { width: 110 },
  lines: { flex: 1, minWidth: 160 },
  bold: { fontWeight: "700" },
  groups: { gap: 18 },
  list: { gap: 8 },
  items: { flexDirection: "row", flexWrap: "wrap", rowGap: 8 },
  item: { flexDirection: "row", gap: 10, paddingRight: 10 },
  dot: { width: 6, height: 6, borderRadius: 3, marginTop: 10 },
  itemText: { flex: 1 },
  studies: { gap: 0, paddingVertical: 4 },
  study: { flexDirection: "row", gap: 12, paddingVertical: 12, minHeight: 48 },
  studyText: { fontSize: 15, lineHeight: 21 },
  studyIcon: { marginTop: 2 },
})
