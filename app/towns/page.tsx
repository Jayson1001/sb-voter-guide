import type { Metadata } from "next";
import Link from "next/link";
import TownPicker from "@/components/TownPicker";
import { Burst, Kicker, Panel, SourceNote } from "@/components/comic/Comic";
import { towns } from "@/lib/towns";
import { TOWN_GUIDES, TOWN_MEETING_DAY } from "@/lib/elections";

export const metadata: Metadata = {
  title: "Find your Vermont town | Vermont Voter Guide",
  description:
    "Every Vermont town and city: your town clerk, your House and Senate districts, and Town Meeting Day (Tuesday, March 2, 2027).",
};

const byCounty = towns.reduce<Record<string, typeof towns>>((acc, t) => {
  (acc[t.county] ??= []).push(t);
  return acc;
}, {});
const counties = Object.keys(byCounty).sort();

export default function TownsIndex() {
  return (
    <main className="max-w-5xl mx-auto px-4 sm:px-6 py-8 sm:py-12">
      {/* Masthead */}
      <header className="border-y-[6px] border-double border-comic-ink py-4 mb-8">
        <div className="flex items-center justify-between gap-4">
          <div>
            <Kicker>Statewide edition</Kicker>
            <h1 className="font-comic text-5xl sm:text-7xl leading-[0.9] mt-2 tracking-wide">
              The Vermont <span className="text-comic-red">Voter</span> Guide
            </h1>
            <p className="mt-3 text-lg max-w-xl">
              {towns.length} towns and cities. Find yours for your town clerk, your legislative districts, and what
              to know before Town Meeting Day.
            </p>
          </div>
          <Burst top="Town Meeting" bottom={TOWN_MEETING_DAY.short.toUpperCase()} className="hidden sm:block" />
        </div>
      </header>

      <Panel tone="paper" className="shadow-comic-lg mb-10">
        <TownPicker autoFocus />
      </Panel>

      <h2 className="font-comic text-4xl tracking-wide mb-1">Every town, by county</h2>
      <p className="text-comic-muted mb-5">
        Towns with a <strong className="text-comic-ink">★ full guide</strong> have their local ballot researched in depth.
      </p>
      <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
        {counties.map((c) => (
          <Panel key={c} title={`${c} County`} as="section" id={`county-${c.toLowerCase().replace(/\s+/g, "-")}`}>
            <ul className="columns-2 gap-4 text-[0.95rem] leading-7">
              {byCounty[c].map((t) => (
                <li key={t.slug} className="break-inside-avoid">
                  <Link href={`/towns/${t.slug}`} className="underline decoration-comic-red/50 underline-offset-2 hover:decoration-comic-red hover:bg-comic-yellow">
                    {t.name}
                  </Link>
                  {TOWN_GUIDES[t.slug] && (
                    <>
                      <span aria-hidden="true"> ★</span>
                      <span className="sr-only"> (full guide)</span>
                    </>
                  )}
                </li>
              ))}
            </ul>
          </Panel>
        ))}
      </div>

      <SourceNote
        className="mt-8"
        sources={[
          {
            title: "Vermont Secretary of State — Town Clerk contact information",
            url: "https://sos.vermont.gov/elections/town-clerks/",
          },
        ]}
      />
    </main>
  );
}
