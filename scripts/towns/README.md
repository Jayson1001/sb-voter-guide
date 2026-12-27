# Statewide town data

Generates `data/towns/*.json` (one file per town/city, plus `index.json`) and
`data/districts/{house,senate}.json` from official sources.

```sh
npm run towns:fetch   # download fresh copies of the sources into data/sources/vt/
npm run towns:build   # regenerate data/towns + data/districts from those copies
npm run towns:check   # verify the committed data matches (runs automatically before `next build`)
```

Refreshing is fetch → build → review the diff → commit. The source snapshots
are committed too, so every change in the generated data can be traced to a
change in an official file (`data/sources/vt/manifest.json` records URLs,
retrieval dates and hashes).

## Sources

| Data | Source |
|---|---|
| Town list, county, clerk contact + hours | Secretary of State, [Town Clerk contact information (Excel)](https://outside.vermont.gov/dept/sos/Elections_Division/voters/vermont_town_clerk_contact_information.xlsx) |
| House districts | Legislature, 2022 reapportionment: [districts by town](https://legislature.vermont.gov/reports-and-research/research/reapportionment/2022-house-of-representatives-reapportionment/districts-by-town-2), cross-checked against [towns by district](https://legislature.vermont.gov/reports-and-research/research/reapportionment/2022-house-of-representatives-reapportionment/towns-by-district) |
| Senate districts | Legislature, 2022 reapportionment: [districts by town](https://legislature.vermont.gov/reports-and-research/research/reapportionment/2022-senate-reapportionment/senate-districts-by-town/), cross-checked against [towns by district](https://legislature.vermont.gov/reports-and-research/research/reapportionment/2022-senate-reapportionment/towns-by-senate-district) |

## How the join works

The Secretary of State's list is the master list of towns (247 towns and
cities with clerks). The Legislature's tables use slightly different names, so
`overrides.json` maps them. Every override cites the law it comes from, and the
build fails if an override stops matching the sources, so stale fixes get
noticed:

- **Aliases**: "St. George" → "Saint George", etc.
- **Combined names**: the House tables list Barre, Newport, Rutland and St. Albans
  once for both the city and the town; split using
  [17 V.S.A. § 1893b](https://legislature.vermont.gov/statutes/section/17/034/01893b).
  Essex Town and Essex Junction City are listed as "Essex" because the 2022 districts
  predate Essex Junction's city charter (July 1, 2022). Both get all of old Essex's
  districts plus a note telling voters to confirm with their clerk.
- **Source errors**: the House "by town" page lists Chittenden-6 under South Burlington;
  the statute and the "by district" page both put Chittenden-6 in Shelburne only.
  The Senate pages omit Rutland Town; Act 89 places it in the Rutland district.
- **Corrections shown to readers**: `byTownErrors` and `missing` entries carry a plain-language `note` and the `sources` involved. The build copies them into the town's `corrections`, and the town page shows them under "A note on this information".
- **Skipped**: villages and variant spellings in the Legislature tables (checked to
  agree with their town), and unorganized towns and gores (Averill, Avery's Gore,
  Buel's Gore, Ferdinand, Glastenbury, Lewis, Somerset, Warner's Grant, Warren Gore),
  which have no town clerk. Not covered yet.

## Checks the build runs

- Every town has a county, at least one House district and at least one Senate district.
- Each town's districts agree between the "by town" and "by district" tables (both chambers).
- Villages/variant spellings resolve to the same districts as their town.
- Every override still matches something in the sources.
- Slugs are unique; `--check` fails if generated files are missing, changed or stale.

A town in more than one district is marked `split: true`; the site should tell
voters there to confirm their district (until we have an address lookup).
