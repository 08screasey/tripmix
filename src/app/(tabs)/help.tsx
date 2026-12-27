import { MaterialCommunityIcons } from "@expo/vector-icons"
import { useState, type ReactNode } from "react"
import { Linking, Pressable, ScrollView, StyleSheet, Text, View } from "react-native"
import { Body, Panel, Section, Title, WebLink } from "@/components/ui"
import { CLEAR_RATINGS, DISPLAY, useColors } from "@/lib/theme"

const NUMBERS = [
  ["999", "UK"],
  ["112", "UK and Europe"],
  ["911", "US and Canada"],
  ["000", "Australia"],
]

type IconName = keyof typeof MaterialCommunityIcons.glyphMap
type Tone = { bg: string; fg: string }
const RED: Tone = CLEAR_RATINGS.Dangerous
const GREEN: Tone = CLEAR_RATINGS["Low Risk & Synergy"]

/** A coloured box that is always open. The icon and wording carry the meaning without the colour. */
function Box({ title, icon, tone, children }: { title: string; icon: IconName; tone: Tone; children: ReactNode }) {
  const c = useColors()
  return (
    <View style={[styles.box, { borderColor: tone.bg, backgroundColor: c.surface }]}>
      <View style={[styles.boxHead, { backgroundColor: tone.bg }]}>
        <MaterialCommunityIcons name={icon} size={26} color={tone.fg} />
        <Title size={24} style={[styles.fill, { color: tone.fg }]}>
          {title}
        </Title>
      </View>
      <View style={styles.boxBody}>{children}</View>
    </View>
  )
}

/** `spoken` goes before each item for screen readers, where the heading and the icon are easy to miss. */
function List({ items, icon = "circle-medium", tone, spoken }: { items: string[]; icon?: IconName; tone?: Tone; spoken?: string }) {
  const c = useColors()
  return items.map(item => (
    <View
      key={item}
      accessible
      accessibilityLabel={spoken ? `${spoken} ${item[0].toLowerCase()}${item.slice(1)}` : item}
      style={styles.step}
    >
      {tone ? (
        <View style={[styles.badge, { backgroundColor: tone.bg }]}>
          <MaterialCommunityIcons name={icon} size={18} color={tone.fg} />
        </View>
      ) : (
        <View style={styles.bullet}>
          <MaterialCommunityIcons name={icon} size={20} color={c.text} />
        </View>
      )}
      <Body style={styles.fill}>{item}</Body>
    </View>
  ))
}

function Steps({ items }: { items: string[] }) {
  return items.map((item, i) => (
    <View key={item} style={styles.step}>
      <Title size={22} style={styles.number}>
        {i + 1}
      </Title>
      <Body style={styles.fill}>{item}</Body>
    </View>
  ))
}

function Fold({ title, detail, children }: { title: string; detail: string; children: ReactNode }) {
  const c = useColors()
  const [open, setOpen] = useState(false)
  return (
    <Panel style={styles.fold}>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={`${title}. ${detail}`}
        accessibilityState={{ expanded: open }}
        onPress={() => setOpen(!open)}
        style={({ pressed }) => [styles.foldHead, pressed && { opacity: 0.6 }]}
      >
        <View style={styles.fill}>
          <Title size={22}>{title}</Title>
          <Body muted style={styles.foldDetail}>
            {detail}
          </Body>
        </View>
        <MaterialCommunityIcons name={open ? "chevron-up" : "chevron-down"} size={28} color={c.text} />
      </Pressable>
      {open && <View style={[styles.foldBody, { borderColor: c.line }]}>{children}</View>}
    </Panel>
  )
}

/**
 * First aid steps are paraphrased from Talk to Frank and St John Ambulance,
 * not TripSit. Check any change against the pages linked at the bottom.
 *
 * Someone may read this in a panic: one action per line. In the Do not box, the
 * heading and a cross on every line carry the meaning, not the red alone.
 * Warnings anywhere else say "Do not" in full. The first three boxes never collapse.
 */
export default function Help() {
  return (
    <ScrollView contentContainerStyle={styles.page}>
      <Box title="Call an ambulance now if someone:" icon="phone-alert" tone={RED}>
        <List
          items={[
            "Is unconscious or cannot be woken",
            "Is struggling to breathe, or has stopped breathing",
            "Has blue lips or fingertips",
            "Is having a seizure",
            "Is overheating and not cooling down",
          ]}
        />
        <View style={styles.numbers}>
          {NUMBERS.map(([number, place]) => (
            <Pressable
              key={number}
              accessibilityRole="button"
              accessibilityLabel={`Call ${number.split("").join(" ")}, ${place}`}
              onPress={() => void Linking.openURL(`tel:${number}`).catch(() => {})}
              style={({ pressed }) => [styles.call, { backgroundColor: RED.bg, opacity: pressed ? 0.8 : 1 }]}
            >
              <Text style={{ fontFamily: DISPLAY, fontSize: 32, color: RED.fg }}>{number}</Text>
              <Text style={{ fontSize: 15, color: RED.fg }}>{place}</Text>
            </Pressable>
          ))}
        </View>
        <Body>At an event, also send someone to the medical tent or the nearest steward.</Body>
      </Box>

      <Box title="Do" icon="check-bold" tone={GREEN}>
        <List
          icon="check-bold"
          tone={GREEN}
          items={[
            "Stay with them until help arrives.",
            "Start CPR if they are not breathing normally.",
            "Put them in the recovery position if they are unconscious but breathing.",
            "Tell the ambulance crew what was taken, how much and when, if you know.",
            "Hand any leftover drugs to the ambulance crew. It helps them choose the right treatment.",
          ]}
        />
      </Box>

      <Box title="Do not" icon="close-thick" tone={RED}>
        <List
          icon="close-thick"
          tone={RED}
          spoken="Do not"
          items={[
            "Leave them alone",
            "Make them vomit (they could choke)",
            "Give them coffee",
            "Put them in a cold bath",
            "Shout at them or shake them",
          ]}
        />
      </Box>

      <Section title="Step by step">
        <Fold title="CPR for an adult" detail="They are not breathing normally">
          <Steps
            items={[
              "Check for normal breathing for up to 10 seconds. Occasional gasps are not normal breathing.",
              "Call an ambulance and put the phone on speaker.",
              "Send someone else to find a defibrillator. If you are on your own, do not leave the person to look for one.",
              "Put the heel of one hand on the middle of the chest, with your other hand on top. Keep your arms straight.",
              "Push down 5 to 6 cm, 100 to 120 times a minute. Let the chest come back up each time.",
              "If you are trained and willing, give 2 rescue breaths after every 30 pushes. If you are not, keep pushing and do not stop.",
              "Carry on until help takes over, they breathe normally, or a defibrillator tells you to stop.",
            ]}
          />
        </Fold>
        <Fold title="Recovery position" detail="They are unconscious but breathing">
          <Steps
            items={[
              "Kneel beside them and straighten their legs.",
              "Put the arm nearest you at a right angle to their body, elbow bent, palm up.",
              "Bring their other arm across the chest. Hold the back of that hand against the cheek nearest you.",
              "With your other hand, pull their far knee up until the foot is flat on the ground.",
              "Keep their hand on their cheek and pull the far leg to roll them towards you, onto their side.",
              "Tilt the head back and lift the chin to keep the airway open.",
              "Keep checking they are breathing. If they stop, start CPR.",
            ]}
          />
        </Fold>
        <Fold title="Opioid overdose" detail="Heroin, methadone, fentanyl, strong painkillers">
          <Title size={20}>Signs</Title>
          <List
            items={[
              "Very slow breathing, or none",
              "Blue or grey lips or fingertips",
              "Cannot be woken",
              "Very small, pinpoint pupils",
            ]}
          />
          <Title size={20}>What to do</Title>
          <Steps
            items={[
              "Call an ambulance.",
              "If they are not breathing normally, start CPR straight away. Do not delay CPR to find or give naloxone.",
              "If they are unconscious but breathing, put them in the recovery position.",
              "If you have naloxone, use it now and follow the instructions in the kit.",
              "Tell the ambulance crew that you gave naloxone.",
              "Stay with them. Naloxone wears off quickly, so they may need another dose.",
            ]}
          />
        </Fold>
        <Fold title="Overheating" detail="They are very hot, but awake">
          <Steps
            items={[
              "Move them somewhere cool.",
              "Take off extra layers of clothing.",
              "Fan them or use a cool cloth.",
              "Give them small sips of water, slowly.",
              "Call an ambulance if they do not cool down.",
            ]}
          />
        </Fold>
        <Fold title="Panic or a hard time" detail="They are frightened, confused or seeing things">
          <Steps
            items={[
              "Take them somewhere quiet, away from bright lights and loud noise.",
              "Speak calmly.",
              "Help them take slow, deep breaths.",
              "Stay with them until they feel better.",
            ]}
          />
          <WebLink label="Talk to a TripSit volunteer (needs signal)" url="https://tripsit.me/webchat" />
        </Fold>
      </Section>

      <Section title="Where this comes from">
        <Body muted>Summarised from Talk to Frank and St John Ambulance, December 2026.</Body>
        <WebLink label="Talk to Frank: emergencies" url="https://www.talktofrank.com/get-help/what-to-do-in-an-emergency" />
        <WebLink label="St John Ambulance: recovery position" url="https://www.sja.org.uk/first-aid-advice/recovery-position/" />
        <WebLink label="St John Ambulance: CPR" url="https://www.sja.org.uk/first-aid-advice/cpr/" />
      </Section>
    </ScrollView>
  )
}

const styles = StyleSheet.create({
  page: { padding: 16, paddingTop: 20, paddingBottom: 40, gap: 24 },
  fill: { flex: 1 },
  box: { borderWidth: 2, borderRadius: 14, overflow: "hidden" },
  boxHead: { flexDirection: "row", alignItems: "center", gap: 12, paddingHorizontal: 16, paddingVertical: 10 },
  boxBody: { padding: 16, gap: 14 },
  step: { flexDirection: "row", gap: 12 },
  badge: { width: 26, height: 26, borderRadius: 13, alignItems: "center", justifyContent: "center" },
  bullet: { width: 20, height: 25, alignItems: "center", justifyContent: "center" },
  number: { width: 18, lineHeight: 26 },
  numbers: { flexDirection: "row", flexWrap: "wrap", gap: 10 },
  call: { flexGrow: 1, flexBasis: "45%", borderRadius: 14, paddingVertical: 12, alignItems: "center" },
  fold: { padding: 0, gap: 0 },
  foldHead: { minHeight: 64, flexDirection: "row", alignItems: "center", gap: 12, paddingHorizontal: 16, paddingVertical: 12 },
  foldDetail: { fontSize: 15, lineHeight: 21 },
  foldBody: { borderTopWidth: StyleSheet.hairlineWidth, padding: 16, gap: 14 },
})
