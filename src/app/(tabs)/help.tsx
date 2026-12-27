import { Linking, Pressable, ScrollView, StyleSheet, Text, View } from "react-native"
import { Body, Panel, Section, Title, WebLink } from "@/components/ui"
import { DISPLAY, RATINGS } from "@/lib/theme"

const NUMBERS = [
  ["999", "UK"],
  ["112", "UK and Europe"],
  ["911", "US and Canada"],
  ["000", "Australia"],
]

function Steps({ items }: { items: string[] }) {
  return (
    <Panel>
      {items.map((item, i) => (
        <View key={item} style={styles.step}>
          <Title size={22} style={styles.number}>
            {i + 1}
          </Title>
          <Body style={styles.fill}>{item}</Body>
        </View>
      ))}
    </Panel>
  )
}

function Points({ items }: { items: string[] }) {
  return (
    <Panel>
      {items.map(item => (
        <Body key={item}>{item}</Body>
      ))}
    </Panel>
  )
}

/**
 * First aid steps are paraphrased from Talk to Frank and St John Ambulance,
 * not TripSit. Check any change against the pages linked at the bottom.
 */
export default function Help() {
  const { bg, fg } = RATINGS.Dangerous
  return (
    <ScrollView contentContainerStyle={styles.page}>
      <Section title="Call an ambulance now if someone">
        <Points
          items={[
            "is unconscious or can't be woken",
            "is struggling to breathe, or has stopped breathing",
            "has blue lips or fingertips",
            "is having a seizure",
            "is overheating and not cooling down",
          ]}
        />
        <View style={styles.numbers}>
          {NUMBERS.map(([number, place]) => (
            <Pressable
              key={number}
              accessibilityRole="button"
              accessibilityLabel={`Call ${number.split("").join(" ")}, ${place}`}
              onPress={() => void Linking.openURL(`tel:${number}`).catch(() => {})}
              style={({ pressed }) => [styles.call, { backgroundColor: bg, opacity: pressed ? 0.8 : 1 }]}
            >
              <Text style={{ fontFamily: DISPLAY, fontSize: 32, color: fg }}>{number}</Text>
              <Text style={{ fontSize: 15, color: fg }}>{place}</Text>
            </Pressable>
          ))}
        </View>
        <Body>
          At an event, send someone to the medical tent or the nearest steward as well. Tell them what was taken, how much and
          when, if you know.
        </Body>
      </Section>

      <Section title="While you wait">
        <Points
          items={[
            "Stay with them. Don't leave them alone.",
            "Unconscious but breathing: use the recovery position below.",
            "Not breathing normally: start CPR.",
            "Don't make them vomit, give them coffee or put them in a cold bath.",
            "Give any leftover drugs to the ambulance crew. It helps them treat the person.",
          ]}
        />
      </Section>

      <Section title="Recovery position">
        <Steps
          items={[
            "Kneel beside them and straighten their legs.",
            "Put the arm nearest you at a right angle to their body, elbow bent, palm up.",
            "Bring their other arm across the chest. Hold the back of that hand against the cheek nearest you.",
            "With your other hand, pull their far knee up until the foot is flat on the ground.",
            "Keep their hand on their cheek and pull the far leg to roll them towards you, onto their side.",
            "Tilt the head back and lift the chin to keep the airway open. Keep checking they are breathing.",
          ]}
        />
      </Section>

      <Section title="CPR for an adult">
        <Steps
          items={[
            "Check for normal breathing for up to 10 seconds. Occasional gasps are not normal breathing.",
            "Call an ambulance on speaker. Send someone for a defibrillator, but don't leave the person to look for one.",
            "Put the heel of one hand on the middle of the chest, with your other hand on top. Keep your arms straight.",
            "Push down 5 to 6 cm, 100 to 120 times a minute. Let the chest come back up each time.",
            "If you are trained and willing, give 2 rescue breaths after every 30 pushes. If not, keep pushing without stopping.",
            "Carry on until help takes over, they breathe normally, or a defibrillator tells you to stop.",
          ]}
        />
      </Section>

      <Section title="Signs of an opioid overdose">
        <Points
          items={[
            "Very slow breathing, or none",
            "Blue or grey lips or fingertips",
            "Can't be woken",
            "Very small, pinpoint pupils",
          ]}
        />
        <Body>
          Call an ambulance. If you have naloxone, use it now and follow the instructions in the kit. Don&apos;t let it delay
          CPR. It wears off quickly, so stay with them: they may need another dose.
        </Body>
      </Section>

      <Section title="Overheating">
        <Body>
          Move them somewhere cool and take off extra layers. Fan them or use a cool cloth, and have them sip water slowly.
          Call an ambulance if they don&apos;t cool down.
        </Body>
      </Section>

      <Section title="Panicking or having a hard time">
        <Body>
          Take them somewhere quiet, away from bright lights and loud noise. Speak calmly, stay with them, and help them take
          slow, deep breaths.
        </Body>
        <WebLink label="Talk to a TripSit volunteer (needs signal)" url="https://tripsit.me/webchat" />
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
  page: { padding: 16, paddingTop: 20, paddingBottom: 40, gap: 26 },
  fill: { flex: 1 },
  step: { flexDirection: "row", gap: 12 },
  number: { width: 18, lineHeight: 26 },
  numbers: { flexDirection: "row", flexWrap: "wrap", gap: 10 },
  call: { flexGrow: 1, flexBasis: "45%", borderRadius: 14, paddingVertical: 12, alignItems: "center" },
})
