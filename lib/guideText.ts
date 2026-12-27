// Small formatting and lookup helpers shared by the /[town] guide pages.

import type { Metadata } from "next";
import { SITE_NAME } from "@/lib/area";
import type { ContestResult, GuideSource, TownGuide } from "@/lib/guides";
import { getTown } from "@/lib/towns";

export const SOS_RESULTS: GuideSource = {
  title: "Vermont Secretary of State: election results",
  url: "https://sos.vermont.gov/elections/election-info-resources/elections-results-data",
};
export const SOS_REGISTRATION: GuideSource = {
  title: "Vermont Secretary of State: voter registration",
  url: "https://sos.vermont.gov/elections/voters/registration/",
};
export const SOS_MAIL: GuideSource = {
  title: "Vermont Secretary of State: early and absentee voting",
  url: "https://sos.vermont.gov/elections/voters/early-absentee-voting/",
};
export const MVP_URL = "https://mvp.vermont.gov/";

export const fmt = (n: number) => n.toLocaleString("en-US");

export const money = (n: number) =>
  n.toLocaleString("en-US", {
    style: "currency",
    currency: "USD",
    minimumFractionDigits: Number.isInteger(n) ? 0 : 2,
    maximumFractionDigits: 2,
  });

const ISO = /^\d{4}-\d{2}-\d{2}$/;
const at = (iso: string) => new Date(`${iso}T12:00:00`);
export const longDate = (iso: string) =>
  at(iso).toLocaleDateString("en-US", { month: "long", day: "numeric", year: "numeric" });
export const dayDate = (iso: string) =>
  at(iso).toLocaleDateString("en-US", { weekday: "short", month: "long", day: "numeric", year: "numeric" });
/** Term ends come as "2027", "March 2027" or a full date; show all three plainly. */
export const termEnd = (s: string) =>
  ISO.test(s) ? at(s).toLocaleDateString("en-US", { month: "long", year: "numeric" }) : s;

/** "city" or "town", as the Secretary of State lists it. */
export const placeWord = (g: TownGuide) => getTown(g.slug)?.type ?? "town";
export const clerkTitle = (g: TownGuide) => (placeWord(g) === "city" ? "City Clerk" : "Town Clerk");

/** What this town calls its 2026 local vote, with the date it was held. */
export function localVote2026(g: TownGuide) {
  const date = g.townMeeting2026.date;
  return {
    name: !date || date === "2026-03-03" ? "Town Meeting Day" : "annual meeting",
    date: date ? longDate(date) : "2026",
  };
}

/** True when the counts are one town's share of a race decided by a bigger area. */
export const isPartial = (c: ContestResult) => / only$/i.test(c.scope) && !/justice/i.test(c.contest);

export const isLegislative = (c: ContestResult) => /state (senate|house)/i.test(c.contest);

export function uniqueSources(...lists: GuideSource[][]): GuideSource[] {
  const seen = new Map<string, GuideSource>();
  for (const s of lists.flat()) if (!seen.has(s.url)) seen.set(s.url, { title: s.title, url: s.url });
  return [...seen.values()];
}

/** Drops South Burlington's own documents from sources shared with its guide. */
export const notSouthBurlington = (s: GuideSource) => !/southburlingtonvt\.gov/.test(s.url);

export function guideMetadata(g: TownGuide, page: string, title: string, description: string): Metadata {
  const full = `${title} | ${SITE_NAME}`;
  const url = page ? `/${g.slug}/${page}` : `/${g.slug}`;
  return {
    title: full,
    description,
    alternates: { canonical: url },
    openGraph: { title: full, description, url, type: "website", locale: "en_US", siteName: SITE_NAME },
  };
}
