import type { Metadata } from "next";
import Link from "next/link";
import TownPicker from "@/components/TownPicker";
import { Contours, FoundIn, Label } from "@/components/vt/Vt";
import { towns } from "@/lib/towns";
import { TOWN_GUIDES, TOWN_MEETING_DAY } from "@/lib/elections";

export const metadata: Metadata = {
  title: "Find your Vermont town | Vermont Voter Guide",
  description: `Every Vermont town and city: what happens on Town Meeting Day (${TOWN_MEETING_DAY.label}), who represents your town in Montpelier, and who to call with questions.`,
};

const byCounty = towns.reduce<Record<string, typeof towns>>((acc, t) => {
  (acc[t.county] ??= []).push(t);
  return acc;
}, {});
const counties = Object.keys(byCounty).sort();

export default function TownsIndex() {
  return (
    <>
      <header className="relative overflow-hidden bg-vt-forest text-white">
        <Contours />
        <div className="relative max-w-6xl mx-auto px-5 sm:px-7 pt-10 pb-10 sm:pt-20 sm:pb-12 flex flex-wrap items-end justify-between gap-6 sm:gap-8">
          <div className="min-w-0 flex-[1_1_520px]">
            <Label className="text-vt-gold-light">The Vermont Voter Guide</Label>
            <h1 className="mt-2 font-cond font-extrabold uppercase leading-[0.86] text-[56px] sm:text-8xl">Find your town</h1>
            <p className="mt-4 text-lg leading-relaxed max-w-[52ch] text-white/90">
              All {towns.length} Vermont towns and cities: what happens on Town Meeting Day, who represents your town in
              Montpelier, and who to call with questions.
            </p>
          </div>
          <div className="flex-[0_1_280px] border border-vt-gold-light/55 bg-vt-forest/60 px-5 py-4">
            <Label className="text-vt-gold-light">Town Meeting Day</Label>
            <p className="mt-1.5 font-cond font-extrabold uppercase text-[32px] sm:text-[40px] leading-[0.95]">{TOWN_MEETING_DAY.label}</p>
          </div>
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-4 sm:px-7 py-8 sm:py-14">
        <div className="bg-white border border-vt-rule px-4 py-5 sm:px-6 sm:py-6 max-w-2xl">
          <TownPicker />
        </div>

        <h2 className="mt-12 sm:mt-14 font-cond font-bold uppercase text-[32px] sm:text-4xl leading-none">Every town, by county</h2>
        <p className="mt-2 mb-6 text-vt-muted">
          Towns marked ★ also have a full local guide, with every race and question on the ballot.
        </p>
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {counties.map((c) => (
            <section key={c} aria-labelledby={`county-${c}`} className="bg-white border border-vt-rule px-5 pt-4 pb-5">
              <h3 id={`county-${c}`} className="font-cond font-bold uppercase text-2xl border-b border-vt-rule pb-2 mb-3">
                {c} County
              </h3>
              <ul className="columns-2 gap-4 text-base sm:text-[0.97rem]">
                {byCounty[c].map((t) => (
                  <li key={t.slug} className="break-inside-avoid py-1.5 sm:py-0.5">
                    <Link href={`/towns/${t.slug}`} className="underline decoration-vt-rule underline-offset-2 hover:decoration-vt-forest hover:text-vt-forest">
                      {t.name}
                    </Link>
                    {TOWN_GUIDES[t.slug] && (
                      <>
                        <span aria-hidden="true" className="text-vt-brown"> ★</span>
                        <span className="sr-only"> (full local guide)</span>
                      </>
                    )}
                  </li>
                ))}
              </ul>
            </section>
          ))}
        </div>

        <FoundIn
          className="mt-8"
          sources={[
            {
              title: "Vermont Secretary of State — Town Clerk contact information",
              short: "Secretary of State clerk list",
              url: "https://sos.vermont.gov/elections/town-clerks/",
            },
          ]}
        />
      </main>
    </>
  );
}
