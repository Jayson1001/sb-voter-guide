// Validates data/guides/*.json against the rules in lib/guides.ts.
// Usage: node scripts/guides/check.mjs [slug]
import { readdirSync, readFileSync } from "node:fs";
const dir = new URL("../../data/guides/", import.meta.url);
const only = process.argv[2];
const files = readdirSync(dir).filter((f) => f.endsWith(".json") && (!only || f === `${only}.json`));
const DATE = /^\d{4}-\d{2}-\d{2}$/;
let bad = 0;
if (only && !files.length) { console.error(`✗ no data/guides/${only}.json`); process.exit(1); }
for (const f of files) {
  const errs = [];
  const need = (ok, msg) => { if (!ok) errs.push(msg); };
  let g;
  try { g = JSON.parse(readFileSync(new URL(f, dir), "utf8")); } catch (e) { console.error(`✗ ${f}: ${e.message}`); bad++; continue; }
  const src = (s, at) => {
    need(Array.isArray(s) && s.length > 0, `${at}: needs at least one source`);
    for (const x of s ?? []) need(x?.title && /^https?:\/\//.test(x?.url ?? ""), `${at}: source needs a title and full URL`);
  };
  const arr = (a, at) => { need(Array.isArray(a), `${at}: must be a list`); return Array.isArray(a) ? a : []; };
  const num = (n, at) => need(n === null || (typeof n === "number" && n >= 0), `${at}: must be a number or null`);
  const contest = (c, at) => {
    need(c.contest && c.scope, `${at}: needs contest and scope`);
    need(["official", "unofficial"].includes(c.status), `${at}: status`);
    arr(c.rows, `${at}.rows`).forEach((r, i) => { need(r.name, `${at}.rows[${i}].name`); num(r.votes, `${at}.rows[${i}].votes`); need([true, false, null].includes(r.won), `${at}.rows[${i}].won`); });
    src(c.sources, at);
  };
  const question = (q, at) => {
    need(q.title && q.summary, `${at}: needs title and summary`);
    need(["municipal", "school", "other"].includes(q.body), `${at}: body`);
    need(["passed", "failed", null].includes(q.outcome), `${at}: outcome`);
    num(q.yes, `${at}.yes`); num(q.no, `${at}.no`); src(q.sources, at);
  };
  const race = (r, at) => {
    for (const k of ["id", "office", "shortName", "district"]) need(r[k], `${at}.${k} missing`);
    for (const k of ["seats", "voteFor", "termYears"]) need(typeof r[k] === "number", `${at}.${k} must be a number`);
    need(arr(r.candidates, `${at}.candidates`).length > 0, `${at}: no candidates`);
    for (const c of r.candidates ?? []) need(c.name && c.ballotLabel && Array.isArray(c.parties), `${at}: candidate needs name, ballotLabel, parties`);
  };
  try {
    need(g.slug === f.replace(".json", ""), "slug must match the file name");
    need(g.name, "name"); need(DATE.test(g.lastUpdated), "lastUpdated must be YYYY-MM-DD");
    need(g.overview?.text, "overview.text"); src(g.overview?.sources, "overview");
    need(g.links && "website" in g.links && "elections" in g.links && "results" in g.links, "links");
    need(arr(g.voting?.pollingPlaces, "voting.pollingPlaces").every((p) => p.name && p.address && Array.isArray(p.districts)), "voting.pollingPlaces shape"); src(g.voting?.sources, "voting");
    const n = g.general;
    need(arr(n.stateSenate, "general.stateSenate").length > 0, "general.stateSenate is empty"); n.stateSenate.forEach((r, i) => race(r, `stateSenate[${i}]`));
    need(arr(n.stateHouse, "general.stateHouse").length > 0, "general.stateHouse is empty"); n.stateHouse.forEach((r, i) => race(r, `stateHouse[${i}]`));
    num(n.justicesOfThePeace.seats, "jp.seats"); if (arr(n.justicesOfThePeace.candidates, "jp.candidates").length) src(n.justicesOfThePeace.sources, "jp");
    arr(n.localQuestions, "general.localQuestions").forEach((q, i) => question(q, `general.localQuestions[${i}]`));
    arr(n.sampleBallots, "general.sampleBallots"); arr(n.results, "general.results").forEach((c, i) => contest(c, `general.results[${i}]`));
    arr(g.primary.results, "primary.results").forEach((c, i) => contest(c, `primary.results[${i}]`));
    arr(g.primary.localQuestions, "primary.localQuestions").forEach((q, i) => question(q, `primary.localQuestions[${i}]`));
    const t = g.townMeeting2026;
    arr(t.officers, "tm26.officers").forEach((c, i) => contest(c, `tm26.officers[${i}]`));
    arr(t.questions, "tm26.questions").forEach((q, i) => question(q, `tm26.questions[${i}]`));
    if (t.officers.length || t.questions.length) src(t.sources, "tm26");
    arr(g.budgets, "budgets").forEach((b, i) => { need(["municipal", "school"].includes(b.kind) && b.name && b.fiscalYear && b.summary, `budgets[${i}] shape`); num(b.total, `budgets[${i}].total`); src(b.sources, `budgets[${i}]`); });
    need(arr(g.governingBody.members, "governingBody.members").length > 0, "governingBody.members is empty"); need(DATE.test(g.governingBody.asOf), "governingBody.asOf"); src(g.governingBody.sources, "governingBody");
    const m = g.townMeeting2027;
    arr(m.seatsUp, "tm27.seatsUp"); arr(m.dates, "tm27.dates").forEach((d, i) => need(DATE.test(d.date) && d.event, `tm27.dates[${i}]`)); arr(m.knownQuestions, "tm27.knownQuestions");
    if (m.seatsUp.length || m.dates.length || m.knownQuestions.length) src(m.sources, "tm27");
    arr(g.forums, "forums").forEach((x, i) => need(x.title && x.host && /^https?:/.test(x.url ?? ""), `forums[${i}]`));
    arr(g.gaps, "gaps");
  } catch (e) { errs.push(`structure: ${e.message}`); }
  if (errs.length) { bad++; console.error(`✗ ${f}\n  - ${errs.join("\n  - ")}`); } else console.log(`✓ ${f}`);
}
if (bad) process.exit(1);
