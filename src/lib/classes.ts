/**
 * Well-known drugs in each class on TripSit's chart, to show what it covers.
 * All are in TripSit's data. GHB/GBL is left out because its name says it all.
 */
export const CLASS_EXAMPLES: Record<string, string[]> = {
  "group:2c-t-x": ["2C-T-2", "2C-T-4", "2C-T-7"],
  "group:2c-x": ["2C-B", "2C-E", "2C-I"],
  "group:5-meo-xxt": ["5-MeO-DMT", "5-MeO-DPT", "5-MeO-MET"],
  "group:amphetamines": ["Amphetamine", "Methamphetamine", "Adderall"],
  "group:benzodiazepines": ["Diazepam", "Alprazolam", "Lorazepam"],
  "group:dox": ["DOB", "DOC", "DOM"],
  "group:maois": ["Moclobemide", "Ayahuasca", "Changa"],
  "group:nbomes": ["25B-NBOMe", "25C-NBOMe", "25I-NBOMe"],
  "group:opioids": ["Heroin", "Codeine", "Oxycodone"],
  "group:ssris": ["Citalopram", "Fluoxetine", "Sertraline"],
}
