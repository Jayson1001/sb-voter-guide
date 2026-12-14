// Official sources for the statewide town data. Each one is snapshotted into
// data/sources/vt/ by fetch-sources.mjs so builds are reproducible and a data
// refresh shows up as a reviewable diff.

export const SOURCES = {
  clerks: {
    file: "town-clerk-contact-information.xlsx",
    url: "https://outside.vermont.gov/dept/sos/Elections_Division/voters/vermont_town_clerk_contact_information.xlsx",
    title: "Vermont Secretary of State — Town Clerk contact information (Excel)",
    page: "https://sos.vermont.gov/elections/town-clerks/",
  },
  houseByTown: {
    file: "house-districts-by-town.html",
    url: "https://legislature.vermont.gov/reports-and-research/research/reapportionment/2022-house-of-representatives-reapportionment/districts-by-town-2",
    title: "Vermont Legislature — 2022 House Reapportionment, House Districts by Town (Act 89)",
  },
  houseTownsByDistrict: {
    file: "house-towns-by-district.html",
    url: "https://legislature.vermont.gov/reports-and-research/research/reapportionment/2022-house-of-representatives-reapportionment/towns-by-district",
    title: "Vermont Legislature — 2022 House Reapportionment, Towns by House District (Act 89)",
  },
  senateByTown: {
    file: "senate-districts-by-town.html",
    url: "https://legislature.vermont.gov/reports-and-research/research/reapportionment/2022-senate-reapportionment/senate-districts-by-town/",
    title: "Vermont Legislature — 2022 Senate Reapportionment, Senate Districts by Town (Act 89)",
  },
  senateTownsByDistrict: {
    file: "senate-towns-by-district.html",
    url: "https://legislature.vermont.gov/reports-and-research/research/reapportionment/2022-senate-reapportionment/towns-by-senate-district",
    title: "Vermont Legislature — 2022 Senate Reapportionment, Towns by Senate District (Act 89)",
  },
};

// Cited by overrides.json, not parsed.
export const LAW = {
  houseStatute: {
    title: "17 V.S.A. § 1893b — House of Representatives Districts",
    url: "https://legislature.vermont.gov/statutes/section/17/034/01893b",
  },
  act89: {
    title: "2022 Acts and Resolves No. 89 (H.722), as enacted — Senate districts, Sec. 3",
    url: "https://legislature.vermont.gov/Documents/2022/Docs/ACTS/ACT089/ACT089%20As%20Enacted.pdf",
  },
};

export const SNAPSHOT_DIR = new URL("../../data/sources/vt/", import.meta.url);
