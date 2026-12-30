import { Alert } from "react-native"
import { isTripSit, openLink } from "@/lib/open-link"

test.each([
  ["https://tripsit.me/webchat", true],
  ["https://drugs.tripsit.me/lsd", true],
  ["http://wiki.tripsit.me/wiki/Drug_combinations", true],
  ["https://github.com/TripSit/drugs", true],
  ["https://nottripsit.me", false],
  ["https://tripsit.me.example.com", false],
  ["https://example.com/tripsit.me", false],
  ["https://github.com/other/drugs", false],
])("%s is TripSit's: %s", (url, expected) => expect(isTripSit(url)).toBe(expected))

test("only other sites are said not to be part of TripMix", () => {
  const alert = jest.spyOn(Alert, "alert").mockImplementation(() => {})
  openLink("https://tripsit.me")
  openLink("https://www.talktofrank.com")
  const [tripsit, other] = alert.mock.calls.map(call => call[1])
  expect(tripsit).not.toMatch(/not part of/)
  expect(tripsit).toMatch(/internet connection/)
  expect(other).toMatch(/not part of TripMix/)
})
