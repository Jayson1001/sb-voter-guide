import type { Metadata } from "next";
import Link from "next/link";
import TownPicker from "@/components/TownPicker";
import { Contours, FoundIn, Label } from "@/components/vt/Vt";
import { towns } from "@/lib/towns";
import { AREA_NAME, SITE_NAME } from "@/lib/area";
import { TOWN_GUIDES, TOWN_MEETING_DAY } from "@/lib/elections";

export const metadata: Metadata = {
  title: SITE_NAME,
  description: `${towns.map((t) => t.name).join(", ")}: what happens on Town Meeting Day (${TOWN_MEETING_DAY.label}), who represents your town in Montpelier, and who to call with questions.`,
};

export default function TownsIndex() {
  return (
    <>
      <header className="relative overflow-hidden bg-vt-forest text-white">
        <Contours />
        <div className="relative max-w-6xl mx-auto px-5 sm:px-7 pt-10 pb-10 sm:pt-20 sm:pb-12 flex flex-wrap items-end justify-between gap-6 sm:gap-8">
          <div className="min-w-0 flex-[1_1_520px]">
            <Label className="text-vt-gold-light">{SITE_NAME}</Label>
            <h1 className="mt-2 font-cond font-extrabold uppercase leading-[0.86] text-[56px] sm:text-8xl">Find your town</h1>
            <p className="mt-4 text-lg leading-relaxed max-w-[52ch] text-white/90">
              {towns.length} towns and cities in the {AREA_NAME}: what happens on Town Meeting Day, who represents your town in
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

        <h2 className="mt-12 sm:mt-14 font-cond font-bold uppercase text-[32px] sm:text-4xl leading-none">Towns and cities</h2>
        <p className="mt-2 mb-6 text-vt-muted">
          Towns marked ★ also have a full local guide, with every race and question on the ballot.
        </p>
        <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {towns.map((t) => (
            <li key={t.slug}>
              <Link
                href={`/towns/${t.slug}`}
                className="flex items-center min-h-[64px] h-full bg-white border border-vt-rule px-5 py-4 font-cond font-bold uppercase text-2xl leading-none hover:border-vt-forest hover:text-vt-forest"
              >
                <span>
                  {t.name}
                  {TOWN_GUIDES[t.slug] && (
                    <>
                      <span aria-hidden="true" className="text-vt-brown"> ★</span>
                      <span className="sr-only"> (full local guide)</span>
                    </>
                  )}
                </span>
              </Link>
            </li>
          ))}
        </ul>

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
