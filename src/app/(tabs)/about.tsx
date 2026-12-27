import { ScrollView, StyleSheet, View } from "react-native"
import { Body, RatingBand, Section, WebLink } from "@/components/ui"
import { STATUSES } from "@/data/types"
import { useColors } from "@/lib/theme"
import { useData } from "@/state/data"

export default function About() {
  const c = useColors()
  const { data } = useData()
  return (
    <ScrollView contentContainerStyle={styles.page}>
      <Section title="What the ratings mean">
        {STATUSES.map(status => (
          <View key={status} style={[styles.card, { backgroundColor: c.surface, borderColor: c.edge }]}>
            <RatingBand rating={status} />
            <Body style={styles.definition}>{data.definitions[status]}</Body>
          </View>
        ))}
        <View style={[styles.card, { backgroundColor: c.surface, borderColor: c.edge }]}>
          <RatingBand rating="Not rated" />
          <Body style={styles.definition}>TripSit has no rating for this pair. That does not mean it is safe.</Body>
        </View>
      </Section>

      <Section title="Privacy">
        <Body>
          TripMix has no accounts or tracking. What you look up is never saved or sent anywhere. The app only goes online when
          you check for new data or open a link.
        </Body>
      </Section>

      <Section title="Limits">
        <Body>
          This is a quick reference, not medical advice. Drugs are often not what they are sold as, so test them. A missing
          warning does not mean there is no danger.
        </Body>
      </Section>

      <Section title="Credits">
        <Body>
          All drug and combination information comes from TripSit&apos;s drug database. TripMix is made by Sam Creasey.
        </Body>
        <Body muted>
          Required Notice: Copyright TripSit (https://tripsit.me). Used for noncommercial purposes under the PolyForm
          Noncommercial License 1.0.0.
        </Body>
        <Body>
          The order of the most commonly used drugs comes from the Global Drug Survey 2021, which asked 32,022 people in 22
          countries. Most of them already used drugs, so it does not describe the whole population.
        </Body>
        <WebLink label="TripSit" url="https://tripsit.me" />
        <WebLink label="TripSit drug database" url="https://github.com/TripSit/drugs" />
        <WebLink label="Global Drug Survey 2021" url="https://www.globaldrugsurvey.com/wp-content/uploads/2021/12/Report2021_global.pdf" />
        <WebLink label="Licence" url="https://polyformproject.org/licenses/noncommercial/1.0.0" />
      </Section>
    </ScrollView>
  )
}

const styles = StyleSheet.create({
  page: { padding: 16, paddingTop: 20, paddingBottom: 40, gap: 26 },
  card: { borderRadius: 14, borderWidth: 1, overflow: "hidden" },
  definition: { padding: 16 },
})
