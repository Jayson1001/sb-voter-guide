// Statewide election facts used across town pages. Each carries its source.

export const TOWN_MEETING_DAY = {
  iso: "2027-03-02",
  label: "Tuesday, March 2, 2027",
  short: "Mar 2",
  sources: [
    {
      title: "17 V.S.A. § 2640 — annual town meeting on the first Tuesday of March",
      short: "17 V.S.A. § 2640",
      url: "https://legislature.vermont.gov/statutes/section/17/055/02640",
    },
  ],
};

export const SOS_TOWN_MEETING = {
  title: "Vermont Secretary of State — Town Meeting & Local Elections",
  short: "Secretary of State: Town Meeting & local elections",
  url: "https://sos.vermont.gov/elections/election-info-resources/town-meeting-local-elections",
};

export const MY_VOTER_PAGE = {
  title: "My Voter Page (Vermont Secretary of State)",
  short: "My Voter Page",
  url: "https://mvp.vermont.gov",
};

/** Towns with a researched, full local guide on this site. */
export const TOWN_GUIDES: Record<string, { href: string; label: string }> = {
  "south-burlington": { href: "/south-burlington", label: "South Burlington's full voter guide" },
  // These seven are built from data/guides/<slug>.json by app/[town].
  "burlington": { href: "/burlington", label: "Burlington's full voter guide" },
  "winooski": { href: "/winooski", label: "Winooski's full voter guide" },
  "williston": { href: "/williston", label: "Williston's full voter guide" },
  "colchester": { href: "/colchester", label: "Colchester's full voter guide" },
  "shelburne": { href: "/shelburne", label: "Shelburne's full voter guide" },
  "essex-town": { href: "/essex-town", label: "Essex Town's full voter guide" },
  "essex-junction-city": { href: "/essex-junction-city", label: "Essex Junction City's full voter guide" },
};
