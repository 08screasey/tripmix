import { MaterialCommunityIcons } from "@expo/vector-icons"
import type { ReactNode } from "react"
import { Linking, Pressable, StyleSheet, Text, View, type StyleProp, type TextStyle, type ViewStyle } from "react-native"
import { DISPLAY, useColors, useRatings, type Rating } from "@/lib/theme"

export function Body({ children, muted, style }: { children: ReactNode; muted?: boolean; style?: StyleProp<TextStyle> }) {
  const c = useColors()
  return <Text style={[styles.body, { color: muted ? c.muted : c.text }, style]}>{children}</Text>
}

export function Title({ children, size = 26, style }: { children: ReactNode; size?: number; style?: StyleProp<TextStyle> }) {
  const c = useColors()
  return (
    <Text
      accessibilityRole="header"
      style={[{ fontFamily: DISPLAY, fontSize: size, lineHeight: Math.round(size * 1.28), color: c.text }, style]}
    >
      {children}
    </Text>
  )
}

export function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <View style={styles.section}>
      <Title size={22}>{title}</Title>
      {children}
    </View>
  )
}

export function Panel({ children, style }: { children: ReactNode; style?: StyleProp<ViewStyle> }) {
  const c = useColors()
  return <View style={[styles.panel, { backgroundColor: c.surface, borderColor: c.edge }, style]}>{children}</View>
}

export function Button({
  label,
  onPress,
  icon,
  quiet,
  disabled,
}: {
  label: string
  onPress: () => void
  icon?: keyof typeof MaterialCommunityIcons.glyphMap
  quiet?: boolean
  disabled?: boolean
}) {
  const c = useColors()
  const fg = quiet ? c.text : c.onAction
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityState={{ disabled }}
      disabled={disabled}
      onPress={onPress}
      style={({ pressed }) => [
        styles.button,
        { backgroundColor: quiet ? c.raised : c.action, opacity: disabled ? 0.5 : pressed ? 0.75 : 1 },
      ]}
    >
      {icon && <MaterialCommunityIcons name={icon} size={20} color={fg} />}
      <Text style={[styles.buttonText, { color: fg }]}>{label}</Text>
    </Pressable>
  )
}

export function WebLink({ label, url }: { label: string; url: string }) {
  const c = useColors()
  return (
    <Pressable
      accessibilityRole="link"
      accessibilityLabel={label}
      accessibilityHint="Opens in your browser and needs a connection"
      onPress={() => void Linking.openURL(url).catch(() => {})}
      style={styles.link}
    >
      <Text style={[styles.body, styles.linkText, { color: c.link }]}>{label}</Text>
      <MaterialCommunityIcons name="open-in-new" size={16} color={c.link} />
    </Pressable>
  )
}

export function RatingBand({ rating, children }: { rating: Rating; children?: ReactNode }) {
  const { bg, fg, icon } = useRatings()[rating]
  return (
    <View style={[styles.band, { backgroundColor: bg }]}>
      <MaterialCommunityIcons name={icon} size={30} color={fg} />
      <View style={styles.bandText}>
        <Text style={{ fontFamily: DISPLAY, fontSize: 26, lineHeight: 33, color: fg }}>{rating}</Text>
        {children && <Text style={[styles.bandPair, { color: fg }]}>{children}</Text>}
      </View>
    </View>
  )
}

/** TripSit asks for this wherever its information appears. */
export function Attribution({ url = "https://tripsit.me/factsheets", label = "TripSit factsheets" }) {
  const c = useColors()
  return (
    <View style={[styles.attribution, { borderColor: c.line }]}>
      <Body muted style={styles.small}>
        Source: TripSit. This is a quick reference only. Do more research before you decide anything.
      </Body>
      <WebLink url={url} label={label} />
    </View>
  )
}

const styles = StyleSheet.create({
  body: { fontSize: 17, lineHeight: 25 },
  small: { fontSize: 15, lineHeight: 21 },
  section: { gap: 12 },
  panel: { borderRadius: 14, borderWidth: 1, padding: 16, gap: 10 },
  button: {
    minHeight: 52,
    borderRadius: 14,
    paddingHorizontal: 18,
    paddingVertical: 12,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
  },
  buttonText: { fontSize: 17, fontWeight: "600", flexShrink: 1 },
  link: { minHeight: 44, flexDirection: "row", alignItems: "center", gap: 6 },
  linkText: { fontWeight: "600", flexShrink: 1 },
  band: { flexDirection: "row", alignItems: "center", gap: 12, paddingHorizontal: 16, paddingVertical: 12 },
  bandText: { flex: 1 },
  bandPair: { fontSize: 17, lineHeight: 23, fontWeight: "600" },
  attribution: { borderTopWidth: StyleSheet.hairlineWidth, paddingTop: 14, gap: 2 },
})
