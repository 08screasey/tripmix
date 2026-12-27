# TripMix

An offline pocket reference for drug harm reduction, for iPhone and Android. It shows [TripSit](https://tripsit.me)'s
factsheets and combination ratings with no signal, including the first time you open it.

- **Combine**: pick up to six drugs or classes and see TripSit's rating for every pair, most severe first.
- **Drugs**: search 555 factsheets by name or street name.
- **Emergency**: who to call, the recovery position, CPR and overdose signs.
- **About**: what the ratings mean, how old the data is, and a button to fetch newer data.

Built with Expo, React Native and TypeScript. The original 2021 Gatsby web app is in the history at `cfecc0e`.

## Run it

```bash
npm install
npx expo start --go
```

This works in Expo Go: press `i` for the iPhone simulator, `a` for Android, or scan the QR code with your phone. If another
project is using port 8081, add `--port 8082`. To build the full app instead, use `npm run ios` (needs Xcode) or
`npm run android` (needs Android Studio).

`npm test` checks the data and ratings, and `npm run typecheck` checks the types.

## Data

`npm run update-data` downloads the current [TripSit/drugs](https://github.com/TripSit/drugs) files into
`assets/data/tripsit.json`, which ships inside the app. There is no scraper. In the app, "Check for new data" runs the
same code and saves the result on the phone.

Rules the code follows, because this is safety information:

- Ratings and wording are TripSit's own. A missing rating is shown as "Not rated", never as low risk.
- A drug gets a class rating (diazepam as a benzodiazepine) only by the rules TripSit's own bot uses. See
  `src/data/chart.ts`.
- Doses come from TripSit's written dose text. It becomes a table only if every character can be read; otherwise the
  text is shown as written. TripSit's separate `formatted_dose` field is wrong for some drugs (it lists snorted 2C-C
  doses as oral), so it is used only when there is no written text. Drugs where the two disagree are flagged in the app.

The first aid steps in `src/app/(tabs)/help.tsx` are summarised from Talk to Frank and St John Ambulance, not TripSit.

## Data licence

Required Notice: Copyright TripSit (https://tripsit.me)

TripSit's data is under the
[PolyForm Noncommercial License 1.0.0](https://polyformproject.org/licenses/noncommercial/1.0.0). The app must stay
noncommercial, and TripSit asks for credit and a link wherever the information appears.
