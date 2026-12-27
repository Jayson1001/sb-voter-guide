// The local voter guide for each town, one file per town in data/guides/.
// South Burlington's guide predates this and lives in app/south-burlington.
// Statewide and county races, and Proposals 3 and 4, are the same for every
// town and stay in data/general-races.json and data/ballot-measures.json.
//
// Rules: every fact has a source. Something we couldn't confirm is null (or an
// empty list) and is explained in `gaps`; it is never guessed.
// `npm run guides:check` enforces the shape.

//
// Server-only: getGuide() reads from disk during `next build`. Client
// components may import types from here, nothing else.

import { readdirSync, readFileSync } from "node:fs";
import path from "node:path";
import type { GeneralRace } from "@/components/GeneralRaceCard";

export interface GuideSource {
  title: string;
  url: string;
}

/** Vote counts for one contest, in this town unless `scope` says otherwise. */
export interface ContestResult {
  contest: string;
  /** e.g. "Winooski only", "Whole district", "Statewide". */
  scope: string;
  status: "official" | "unofficial";
  rows: { name: string; votes: number | null; won: boolean | null }[];
  sources: GuideSource[];
}

/** A question on a local ballot: budget, bond, charter change, etc. */
export interface LocalQuestion {
  title: string;
  /** Plain-English explanation, one to three sentences. */
  summary: string;
  body: "municipal" | "school" | "other";
  outcome: "passed" | "failed" | null;
  yes: number | null;
  no: number | null;
  sources: GuideSource[];
}

export interface TownGuide {
  slug: string;
  name: string;
  /** YYYY-MM-DD */
  lastUpdated: string;
  /** Two or three plain sentences: how the town is governed and how it votes. */
  overview: { text: string; sources: GuideSource[] };
  links: { website: string | null; elections: string | null; results: string | null };

  voting: {
    /** One entry per polling place; `districts` are House districts or wards. */
    pollingPlaces: { name: string; address: string; districts: string[] }[];
    hours: string | null;
    dropBox: string | null;
    earlyVoting: string | null;
    notes: string | null;
    sources: GuideSource[];
  };

  /** Races on the Nov 3, 2026 ballot that differ by town. */
  general: {
    stateSenate: GeneralRace[];
    stateHouse: GeneralRace[];
    justicesOfThePeace: {
      seats: number | null;
      candidates: { name: string; ballotLabel: string; parties: string[] }[];
      sources: GuideSource[];
    };
    /** Local questions on the Nov 3 ballot; empty if there were none. */
    localQuestions: LocalQuestion[];
    sampleBallots: GuideSource[];
    results: ContestResult[];
    turnout: { ballotsCast: number | null; registered: number | null; sources: GuideSource[] } | null;
  };

  /** Aug 11, 2026 primary, this town's contested legislative races and any local question. */
  primary: { results: ContestResult[]; localQuestions: LocalQuestion[] };

  /** The March 3, 2026 annual meeting / city election. */
  townMeeting2026: {
    date: string | null;
    format: string | null;
    turnout: { ballotsCast: number | null; registered: number | null } | null;
    officers: ContestResult[];
    questions: LocalQuestion[];
    sources: GuideSource[];
  };

  budgets: {
    kind: "municipal" | "school";
    name: string;
    fiscalYear: string;
    total: number | null;
    /** What the amount covers and what it meant for taxes, as the source states it. */
    summary: string;
    sources: GuideSource[];
  }[];

  /** Who runs the town now. */
  governingBody: {
    name: string;
    members: { name: string; role: string | null; ward: string | null; termEnds: string | null }[];
    asOf: string;
    sources: GuideSource[];
  };

  /** Town Meeting Day, March 2, 2027. Only what the town has published. */
  townMeeting2027: {
    seatsUp: { office: string; ward: string | null; termYears: number | null }[];
    dates: { date: string; event: string }[];
    knownQuestions: { title: string; summary: string }[];
    notes: string | null;
    sources: GuideSource[];
  };

  /** Recorded local forums and debates for races in this town. */
  forums: { title: string; host: string; date: string | null; url: string }[];

  /** What we looked for and could not confirm, in plain language for readers. */
  gaps: string[];
}

const GUIDES_DIR = path.join(process.cwd(), "data", "guides");

const guides: Record<string, TownGuide> = Object.fromEntries(
  readdirSync(GUIDES_DIR)
    .filter((f) => f.endsWith(".json"))
    .map((f) => {
      const g = JSON.parse(readFileSync(path.join(GUIDES_DIR, f), "utf8")) as TownGuide;
      return [g.slug, g];
    })
);

export function getGuide(slug: string): TownGuide | null {
  return guides[slug] ?? null;
}

export type GuidePage = "general" | "how-to-vote" | "results" | "budget" | "sources";

/** The subpages a town has data for, in menu order. */
export function guidePages(g: TownGuide): GuidePage[] {
  const t = g.townMeeting2026;
  const hasResults =
    g.general.results.length + g.general.localQuestions.length + g.primary.results.length +
      g.primary.localQuestions.length + t.officers.length + t.questions.length > 0;
  return [
    "general",
    "how-to-vote",
    ...(hasResults ? (["results"] as const) : []),
    ...(g.budgets.length ? (["budget"] as const) : []),
    "sources",
  ];
}

/** generateStaticParams for /[town] (no page) or /[town]/<page>. */
export function guideParams(page?: GuidePage) {
  return Object.values(guides)
    .filter((g) => !page || guidePages(g).includes(page))
    .map((g) => ({ town: g.slug }));
}

/** What the site menu needs to know about each town guide. */
export type GuideNav = Record<string, { name: string; pages: GuidePage[] }>;
export const guideNav: GuideNav = Object.fromEntries(
  Object.values(guides).map((g) => [g.slug, { name: g.name, pages: guidePages(g) }])
);
