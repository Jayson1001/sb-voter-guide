// The towns this site covers. The data in data/towns/ is statewide; this list
// is the only thing that limits which towns get a page or show up in search.
// To add a town, add its slug from data/towns/index.json.

export const AREA_NAME = "Greater Burlington Area";
export const SITE_NAME = "Greater Burlington Area Voter Guide";

export const AREA_TOWNS = [
  "burlington",
  "south-burlington",
  "winooski",
  "williston",
  "colchester",
  "shelburne",
  "essex-town",
  "essex-junction-city",
];

export const inArea = (t: { slug: string }) => AREA_TOWNS.includes(t.slug);
