#!/usr/bin/env node
// Build data/towns/*.json and data/districts/*.json from the snapshots in
// data/sources/vt/ (see fetch-sources.mjs). Pure and offline: same inputs,
// same output.
//
//   npm run towns:build          write the data
//   npm run towns:check          verify only; exit 1 if the committed data is stale or invalid
//
// The town list (and county, clerk) comes from the Secretary of State's clerk
// spreadsheet. House and Senate districts come from the Legislature's "by town"
// tables, cross-checked against its "by district" tables. overrides.json fixes
// the few names that don't join cleanly, each with a legal citation.

import { readFile, writeFile, mkdir, readdir, rm } from "node:fs/promises";
import readXlsxFile from "read-excel-file/node";
import { SOURCES, LAW, SNAPSHOT_DIR } from "./sources.mjs";

const ROOT = new URL("../../", import.meta.url);
const TOWNS_DIR = new URL("data/towns/", ROOT);
const DISTRICTS_DIR = new URL("data/districts/", ROOT);
const CHECK_ONLY = process.argv.includes("--check");

const overrides = JSON.parse(await readFile(new URL("overrides.json", import.meta.url), "utf8"));
const manifest = JSON.parse(await readFile(new URL("manifest.json", SNAPSHOT_DIR), "utf8"));
const errors = [];
const fail = (msg) => errors.push(msg);

// ---------- helpers ----------

const decode = (s) =>
  s
    .replace(/&#8217;|&rsquo;|’/g, "'")
    .replace(/&amp;/g, "&")
    .replace(/&nbsp;/g, " ")
    .replace(/&#(\d+);/g, (_, n) => String.fromCharCode(+n))
    .replace(/\s+/g, " ")
    .trim();

const stripTags = (s) => decode(s.replace(/<[^>]+>/g, " "));

export const slugify = (name) =>
  name
    .toLowerCase()
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/['’.]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");

const html = async (key) =>
  (await readFile(new URL(SOURCES[key].file, SNAPSHOT_DIR), "utf8")).replace(/<script[\s\S]*?<\/script>|<style[\s\S]*?<\/style>/g, "");

const sourceRef = (key) => ({
  title: SOURCES[key].title,
  short: SOURCES[key].short,
  url: SOURCES[key].url,
  retrievedAt: manifest[key].retrievedAt.slice(0, 10),
});
const lawRef = (key) => ({ title: LAW[key].title, short: LAW[key].short, url: LAW[key].url });
const anyRef = (key) => (key in SOURCES ? sourceRef(key) : key in LAW ? lawRef(key) : null);

const senateId = (label) => label.replace(/\s+District$/, "").trim();

// ---------- 1. Town list + clerks (Secretary of State) ----------

const sheets = await readXlsxFile(new URL(SOURCES.clerks.file, SNAPSHOT_DIR).pathname);
if (sheets.length !== 1) fail(`clerk spreadsheet: expected 1 sheet, found ${sheets.length}`);
const rows = sheets[0].data;
const headerIdx = rows.findIndex((r) => r[0] === "County" && r[1] === "Town Name");
if (headerIdx < 0) throw new Error("clerk spreadsheet: header row not found (format changed?)");
const header = rows[headerIdx];
const col = (name) => {
  const i = header.indexOf(name);
  if (i < 0) throw new Error(`clerk spreadsheet: missing column "${name}"`);
  return i;
};
const C = Object.fromEntries(
  [
    "County", "Town Name", "Title", "First Name", "Last Name", "Email", "Phone Number", "Fax Number",
    "Office Address", "Office City", "Office State", "Office Zip",
    "Mailing Address", "Mailing City", "Mailing State", "Mailing Zip",
    "Hours of Operation", "Office_DayPriorElectionsClosure",
  ].map((n) => [n, col(n)])
);
const lastUpdatedRow = rows.slice(0, headerIdx).flat().find((c) => typeof c === "string" && /Last Updated/i.test(c));
const clerkListUpdated = lastUpdatedRow ? lastUpdatedRow.replace(/.*Last Updated:\s*/i, "").trim() : null;

const str = (v) => (v == null ? null : String(v).trim() || null);
const na = (v) => (v && /^n\/?a$/i.test(v) ? null : v);
const zip = (v) => (v == null ? null : String(v).padStart(5, "0"));
const address = (street, city, state, z) =>
  street ? { street: str(street), city: str(city), state: str(state), zip: zip(z) } : null;

const towns = new Map(); // SOS name -> town record (without districts yet)
for (const r of rows.slice(headerIdx + 1)) {
  const name = str(r[C["Town Name"]]);
  if (!name) continue;
  if (towns.has(name)) fail(`clerk spreadsheet: duplicate town "${name}"`);
  const title = str(r[C["Title"]]);
  towns.set(name, {
    slug: slugify(name),
    name,
    type: /city/i.test(title ?? "") ? "city" : "town",
    county: str(r[C["County"]]),
    clerk: {
      title,
      name: [str(r[C["First Name"]]), str(r[C["Last Name"]])].filter(Boolean).join(" ") || null,
      email: str(r[C["Email"]]),
      phone: str(r[C["Phone Number"]]),
      fax: str(r[C["Fax Number"]]),
      office: address(r[C["Office Address"]], r[C["Office City"]], r[C["Office State"]], r[C["Office Zip"]]),
      mailing: address(r[C["Mailing Address"]], r[C["Mailing City"]], r[C["Mailing State"]], r[C["Mailing Zip"]]),
      hours: str(r[C["Hours of Operation"]]),
      closedBeforeElection: na(str(r[C["Office_DayPriorElectionsClosure"]])),
    },
  });
}

// ---------- 2. Legislature tables ----------

// "<li>Town <ul><li><a href=map>District</a>, <a>…</a></li></ul>"
function parseByTown(src) {
  const out = new Map();
  for (const m of src.matchAll(/<li>([^<]+?)\s*<ul>([\s\S]*?)<\/ul>/g)) {
    const name = decode(m[1]);
    const ds = [...m[2].matchAll(/<a [^>]*href="([^"]+)"[^>]*>([^<]+)<\/a>/g)]
      .map((a) => ({ label: decode(a[2]), mapUrl: decode(a[1]).replace(/ /g, "%20") }))
      .filter((d) => d.label); // the page has a few stray empty links (e.g. under Isle La Motte)
    if (!ds.length) continue;
    out.set(name, [...(out.get(name) ?? []), ...ds]);
  }
  return out;
}

// "<li><a href=map>District</a> (2 Members) <ul>Town, Town…</ul>"
function parseByDistrict(src) {
  const out = new Map();
  for (const m of src.matchAll(/<a [^>]*href="([^"]+)"[^>]*>([^<]+)<\/a>\s*\((\d+) Members?\)[\s\S]*?<ul>([\s\S]*?)<\/ul>/g)) {
    const label = decode(m[2]);
    out.set(label, {
      label,
      mapUrl: decode(m[1]).replace(/ /g, "%20"),
      members: Number(m[3]),
      towns: stripTags(m[4]).split(/\s*,\s*/).filter(Boolean),
    });
  }
  return out;
}

const houseByTown = parseByTown(await html("houseByTown"));
const houseByDistrict = parseByDistrict(await html("houseTownsByDistrict"));
const senateByTown = parseByTown(await html("senateByTown"));
const senateByDistrict = parseByDistrict(await html("senateTownsByDistrict"));

if (houseByDistrict.size < 100) fail(`house: only ${houseByDistrict.size} districts parsed (format changed?)`);
if (senateByDistrict.size < 13) fail(`senate: only ${senateByDistrict.size} districts parsed (format changed?)`);

// ---------- 3. Join ----------

const villages = overrides.ignoredNames.villages;
const unorganized = new Set(overrides.ignoredNames.unorganized);
const aliases = overrides.nameAliases;

/** Resolve a Legislature town name to SOS names. Returns [] for names we deliberately skip. */
function resolve(name, chamber) {
  if (unorganized.has(name) || name in villages) return [];
  const combined = overrides[chamber].combined?.[name];
  if (combined) return Object.keys(combined);
  const n = aliases[name] ?? name;
  return towns.has(n) ? [n] : null; // null = unknown name
}

function assign(chamber, byTown, byDistrict, idOf) {
  const result = new Map(); // SOS name -> Set(districtId)
  const add = (t, id) => (result.get(t) ?? result.set(t, new Set()).get(t)).add(id);

  // Known errors in the by-town web table, corrected from the law.
  for (const [name, entry] of Object.entries(overrides[chamber].byTownErrors ?? {})) {
    if (name.startsWith("_")) continue;
    const bad = entry.districts;
    const ds = byTown.get(name) ?? [];
    for (const id of bad) {
      if (!ds.some((d) => idOf(d.label) === id)) fail(`${chamber}: byTownErrors for ${name}/${id} is stale — the source no longer lists it`);
    }
    byTown.set(name, ds.filter((d) => !bad.includes(idOf(d.label))));
  }

  for (const [name, ds] of byTown) {
    const resolved = resolve(name, chamber);
    if (resolved === null) {
      fail(`${chamber}: unknown town name "${name}" in by-town table — add an alias or ignore entry`);
      continue;
    }
    const combined = overrides[chamber].combined?.[name];
    if (combined) {
      const all = new Set(ds.map((d) => idOf(d.label)));
      const claimed = new Set(Object.values(combined).flat());
      for (const id of all) if (!claimed.has(id)) fail(`${chamber}: override for "${name}" doesn't place district ${id}`);
      for (const id of claimed) if (!all.has(id)) fail(`${chamber}: override for "${name}" uses ${id}, not in the source table`);
      for (const [t, ids] of Object.entries(combined)) ids.forEach((id) => add(t, id));
    } else {
      for (const t of resolved) ds.forEach((d) => add(t, idOf(d.label)));
    }
  }

  for (const [t, entry] of Object.entries(overrides[chamber].missing ?? {})) {
    if (result.has(t)) fail(`${chamber}: "missing" override for ${t} is stale — the source now lists it`);
    entry.districts.forEach((id) => add(t, id));
  }

  // Villages / variant spellings must agree with their town.
  for (const [v, town] of Object.entries(villages)) {
    if (!byTown.has(v)) continue;
    const vIds = byTown.get(v).map((d) => idOf(d.label)).sort().join();
    const tIds = [...(result.get(aliases[town] ?? town) ?? [])].sort().join();
    if (vIds !== tIds) fail(`${chamber}: "${v}" (${vIds}) disagrees with ${town} (${tIds})`);
  }

  // Cross-check against the by-district table, both directions.
  const fromDistricts = new Map();
  for (const [label, d] of byDistrict) {
    for (const name of d.towns) {
      const combined = overrides[chamber].combined?.[name];
      const targets = combined
        ? Object.entries(combined).filter(([, ids]) => ids.includes(idOf(label))).map(([t]) => t)
        : resolve(name, chamber);
      if (targets === null) {
        fail(`${chamber}: unknown town name "${name}" in district ${label}`);
        continue;
      }
      for (const t of targets) (fromDistricts.get(t) ?? fromDistricts.set(t, new Set()).get(t)).add(idOf(label));
    }
  }
  for (const [t, ids] of result) {
    if (overrides[chamber].missing?.[t]) continue;
    const other = [...(fromDistricts.get(t) ?? [])].sort().join();
    const mine = [...ids].sort().join();
    if (other !== mine) fail(`${chamber}: ${t} is ${mine} by town but ${other || "(none)"} by district`);
  }
  for (const id of new Set([...result.values()].flatMap((s) => [...s]))) {
    if (![...byDistrict.keys()].some((l) => idOf(l) === id)) fail(`${chamber}: district ${id} not in by-district table`);
  }
  return result;
}

const houseAssign = assign("house", houseByTown, houseByDistrict, (l) => l);
const senateAssign = assign("senate", senateByTown, senateByDistrict, senateId);

function bail() {
  if (!errors.length) return;
  console.error(`✗ ${errors.length} problem(s):\n  ` + errors.join("\n  "));
  process.exit(1);
}
bail();

// ---------- 4. Records ----------

const districtRecords = (chamber, byDistrict, idOf, assignment) =>
  [...byDistrict.values()]
    .map((d) => ({
      id: idOf(d.label),
      slug: slugify(idOf(d.label)),
      chamber,
      members: d.members,
      mapUrl: d.mapUrl,
      towns: [...assignment].filter(([, ids]) => ids.has(idOf(d.label))).map(([t]) => towns.get(t).slug).sort(),
    }))
    .sort((a, b) => a.id.localeCompare(b.id, "en", { numeric: true }));

const houseDistricts = districtRecords("house", houseByDistrict, (l) => l, houseAssign);
const senateDistricts = districtRecords("senate", senateByDistrict, senateId, senateAssign);
const houseById = new Map(houseDistricts.map((d) => [d.id, d]));
const senateById = new Map(senateDistricts.map((d) => [d.id, d]));

const overriddenIn = (chamber, t) =>
  Object.values(overrides[chamber].combined ?? {}).some((c) => t in c) ||
  t in (overrides[chamber].missing ?? {}) ||
  t in (overrides[chamber].byTownErrors ?? {});

// Plain-language notes shown on a town page when we corrected an official source.
const correctionsFor = (t) =>
  ["house", "senate"].flatMap((chamber) =>
    [overrides[chamber].byTownErrors?.[t], overrides[chamber].missing?.[t]]
      .filter(Boolean)
      .map((e) => {
        if (!e.note || !e.sources?.length) fail(`${chamber}: correction for ${t} needs a note and sources`);
        const sources = (e.sources ?? []).map((k) => anyRef(k) ?? (fail(`${t}: unknown source key ${k}`), null)).filter(Boolean);
        return { chamber, text: e.note, sources };
      })
  );

const SLUG_ALIASES = Object.fromEntries(Object.entries(aliases).filter(([k]) => !k.startsWith("_")).map(([k, v]) => [v, k]));

const townRecords = [...towns.values()]
  .map((t) => {
    const h = [...(houseAssign.get(t.name) ?? [])].sort((a, b) => a.localeCompare(b, "en", { numeric: true }));
    const s = [...(senateAssign.get(t.name) ?? [])].sort();
    if (!t.county) fail(`${t.name}: no county`);
    if (!h.length) fail(`${t.name}: no House district`);
    if (!s.length) fail(`${t.name}: no Senate district`);
    const ref = (byId, id) => ({ id, members: byId.get(id).members, mapUrl: byId.get(id).mapUrl });
    const houseSources = [sourceRef("houseByTown")];
    if (overriddenIn("house", t.name)) houseSources.push(lawRef(overrides.house.source));
    const senateSources = [sourceRef("senateByTown")];
    if (overriddenIn("senate", t.name)) senateSources.push(lawRef(overrides.senate.source));
    return {
      ...t,
      aliases: SLUG_ALIASES[t.name] ? [SLUG_ALIASES[t.name]] : [],
      house: { split: h.length > 1, districts: h.map((id) => ref(houseById, id)), sources: houseSources },
      senate: { split: s.length > 1, districts: s.map((id) => ref(senateById, id)), sources: senateSources },
      note: overrides.notes[t.name] ?? null,
      corrections: correctionsFor(t.name),
      clerk: {
        ...t.clerk,
        sources: [{ ...sourceRef("clerks"), listUpdated: clerkListUpdated }],
      },
    };
  })
  .sort((a, b) => a.name.localeCompare(b.name));

const slugs = new Set();
for (const t of townRecords) {
  if (slugs.has(t.slug)) fail(`duplicate slug ${t.slug}`);
  slugs.add(t.slug);
}

const index = townRecords.map((t) => ({
  slug: t.slug,
  name: t.name,
  aliases: t.aliases,
  type: t.type,
  county: t.county,
  house: t.house.districts.map((d) => d.id),
  senate: t.senate.districts.map((d) => d.id),
}));

// ---------- 5. Write / check ----------

if (errors.length) {
  console.error(`✗ ${errors.length} problem(s):\n  ` + errors.join("\n  "));
  process.exit(1);
}

const files = new Map();
const json = (v) => JSON.stringify(v, null, 2) + "\n";
for (const t of townRecords) files.set(new URL(`${t.slug}.json`, TOWNS_DIR), json(t));
files.set(new URL("index.json", TOWNS_DIR), json(index));
files.set(new URL("house.json", DISTRICTS_DIR), json(houseDistricts));
files.set(new URL("senate.json", DISTRICTS_DIR), json(senateDistricts));

const existing = async (dir) => {
  try {
    return (await readdir(dir)).filter((f) => f.endsWith(".json")).map((f) => new URL(f, dir).href);
  } catch {
    return [];
  }
};
const stale = [...(await existing(TOWNS_DIR)), ...(await existing(DISTRICTS_DIR))].filter(
  (href) => ![...files.keys()].some((u) => u.href === href)
);

if (CHECK_ONLY) {
  const drift = [];
  for (const [url, content] of files) {
    const cur = await readFile(url, "utf8").catch(() => null);
    if (cur !== content) drift.push(url.pathname.replace(ROOT.pathname, ""));
  }
  drift.push(...stale.map((h) => new URL(h).pathname.replace(ROOT.pathname, "") + " (stale)"));
  if (drift.length) {
    console.error(`✗ generated data is out of date — run npm run towns:build\n  ` + drift.slice(0, 20).join("\n  "));
    process.exit(1);
  }
  console.log(`✓ ${townRecords.length} towns, ${houseDistricts.length} House + ${senateDistricts.length} Senate districts — up to date`);
} else {
  await mkdir(TOWNS_DIR, { recursive: true });
  await mkdir(DISTRICTS_DIR, { recursive: true });
  for (const h of stale) await rm(new URL(h));
  for (const [url, content] of files) await writeFile(url, content);
  const split = (c) => townRecords.filter((t) => t[c].split).length;
  console.log(
    `✓ wrote ${townRecords.length} towns (${split("house")} split across House districts, ${split("senate")} across Senate), ` +
      `${houseDistricts.length} House + ${senateDistricts.length} Senate districts`
  );
}
