import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import TownPicker from "@/components/TownPicker";
import { Burst, Caption, Kicker, Panel, SourceNote } from "@/components/comic/Comic";
import { getTown, towns, type Address, type Town } from "@/lib/towns";
import { MY_VOTER_PAGE, SOS_TOWN_MEETING, TOWN_GUIDES, TOWN_MEETING_DAY } from "@/lib/elections";

export const dynamicParams = false;

export function generateStaticParams() {
  return towns.map((t) => ({ slug: t.slug }));
}

export function generateMetadata({ params }: { params: { slug: string } }): Metadata {
  const t = getTown(params.slug);
  if (!t) return {};
  return {
    title: `${t.name}, VT — town clerk, districts & Town Meeting Day | Vermont Voter Guide`,
    description: `${t.name} (${t.county} County): your ${t.clerk.title?.toLowerCase() ?? "town clerk"}, your Vermont House and Senate districts, and Town Meeting Day, ${TOWN_MEETING_DAY.label}.`,
  };
}

const kind = (t: Town) => (t.type === "city" ? "City" : "Town");

function AddressLines({ a }: { a: Address }) {
  return (
    <>
      {a.street}
      <br />
      {[a.city, a.state].filter(Boolean).join(", ")} {a.zip}
    </>
  );
}

const sameAddress = (a: Address | null, b: Address | null) =>
  !!a && !!b && a.street === b.street && a.city === b.city && a.zip === b.zip;

const telHref = (p: string) => `tel:+1${p.replace(/\D/g, "").slice(-10)}`;

function Districts({ t, chamber }: { t: Town; chamber: "house" | "senate" }) {
  const c = t[chamber];
  const label = chamber === "house" ? "Vermont House" : "Vermont Senate";
  const seat = (n: number) => `${n} ${chamber === "house" ? "Representative" : "Senator"}${n === 1 ? "" : "s"}`;
  return (
    <div>
      <h3 className="font-comic text-xl tracking-wide">{label}</h3>
      <ul className="mt-1 space-y-1">
        {c.districts.map((d) => (
          <li key={d.id} className="flex flex-wrap items-baseline gap-x-2">
            <span className="font-semibold">{d.id}</span>
            <span className="text-comic-muted text-sm">({seat(d.members)})</span>
            <a href={d.mapUrl} target="_blank" rel="noopener noreferrer" className="text-sm underline text-comic-blue hover:text-comic-ink">
              map (PDF)<span className="sr-only"> of {d.id}</span>
            </a>
          </li>
        ))}
      </ul>
      <SourceNote sources={c.sources} className="mt-2" />
    </div>
  );
}

export default function TownPage({ params }: { params: { slug: string } }) {
  const t = getTown(params.slug);
  if (!t) notFound();
  const guide = TOWN_GUIDES[t.slug];
  const split = t.house.split || t.senate.split;
  const { clerk } = t;

  return (
    <main className="max-w-5xl mx-auto px-4 sm:px-6 py-8 sm:py-12">
      <nav aria-label="Breadcrumb" className="mb-4 text-sm">
        <Link href="/towns" className="underline hover:bg-comic-yellow">All Vermont towns</Link>
        <span aria-hidden="true"> / </span>
        <span>{t.county} County</span>
      </nav>

      {/* Masthead */}
      <header className="border-y-[6px] border-double border-comic-ink py-4 mb-8 flex items-center justify-between gap-4">
        <div className="min-w-0">
          <Kicker>
            {t.county} County · {kind(t)}
          </Kicker>
          <h1 className="font-comic text-6xl sm:text-8xl leading-[0.88] mt-2 tracking-wide break-words">{t.name}</h1>
          {t.aliases.length > 0 && <p className="text-comic-muted mt-1">Also written {t.aliases.join(", ")}</p>}
        </div>
        <Burst top="Town Meeting" bottom={TOWN_MEETING_DAY.short.toUpperCase()} />
      </header>

      {guide && (
        <Link
          href={guide.href}
          className="block mb-8 halftone-blue text-white border-[3px] border-comic-ink shadow-comic-lg px-5 py-4 hover:-translate-y-0.5 transition-transform focus:outline-none focus-visible:ring-4 focus-visible:ring-comic-yellow"
        >
          <span className="font-comic text-3xl tracking-wide">★ Read {guide.label} →</span>
          <span className="block mt-1">Every local race and ballot question, researched and sourced.</span>
        </Link>
      )}

      <div className="grid lg:grid-cols-5 gap-6 lg:gap-8 items-start">
        <div className="lg:col-span-3 space-y-6">
          <Panel title="Town Meeting Day" id="town-meeting">
            <p className="text-2xl font-semibold">{TOWN_MEETING_DAY.label}</p>
            <p className="mt-2 leading-relaxed">
              {t.name} elects its local officers and votes on its budget and other local questions. Towns vote by floor
              meeting, by Australian (paper) ballot, or both, and some meet the evening before. {t.name}&apos;s official
              warning lists what&apos;s on the ballot and when and where to vote. The {clerk.title?.toLowerCase() ?? "clerk"}{" "}
              can tell you where to find it.
            </p>
            <SourceNote sources={[...TOWN_MEETING_DAY.sources, SOS_TOWN_MEETING]} />
          </Panel>

          <Panel title="Your legislative districts" id="districts">
            {split && (
              <Caption className="mb-4">
                <strong>{t.name} is split</strong> across{" "}
                {[
                  t.house.split && `${t.house.districts.length} House districts`,
                  t.senate.split && `${t.senate.districts.length} Senate districts`,
                ]
                  .filter(Boolean)
                  .join(" and ")}
                , so your district depends on your address. Check yours on{" "}
                <a href={MY_VOTER_PAGE.url} target="_blank" rel="noopener noreferrer" className="underline font-semibold">
                  My Voter Page
                </a>{" "}
                or ask the {clerk.title?.toLowerCase() ?? "clerk"}.
              </Caption>
            )}
            {t.note && <Caption className="mb-4">{t.note}</Caption>}
            <div className="grid sm:grid-cols-2 gap-5">
              <Districts t={t} chamber="house" />
              <Districts t={t} chamber="senate" />
            </div>
            <p className="text-sm text-comic-muted mt-4">
              Legislators are elected in November of even-numbered years. The next statewide election is in 2028.
            </p>
          </Panel>
        </div>

        <div className="lg:col-span-2 space-y-6">
          <Panel title={`Your ${clerk.title ?? "Town Clerk"}`} tone="paper" id="clerk">
            {clerk.name && <p className="text-xl font-semibold">{clerk.name}</p>}
            <dl className="mt-2 space-y-2 text-[0.97rem]">
              {clerk.phone && (
                <div>
                  <dt className="sr-only">Phone</dt>
                  <dd>
                    <a href={telHref(clerk.phone)} className="underline font-semibold">{clerk.phone}</a>
                  </dd>
                </div>
              )}
              {clerk.email && (
                <div>
                  <dt className="sr-only">Email</dt>
                  <dd className="break-all">
                    <a href={`mailto:${clerk.email}`} className="underline">{clerk.email}</a>
                  </dd>
                </div>
              )}
              {clerk.office && (
                <div>
                  <dt className="font-comic tracking-wide text-lg">Office</dt>
                  <dd><AddressLines a={clerk.office} /></dd>
                </div>
              )}
              {clerk.mailing && !sameAddress(clerk.office, clerk.mailing) && (
                <div>
                  <dt className="font-comic tracking-wide text-lg">Mailing address</dt>
                  <dd><AddressLines a={clerk.mailing} /></dd>
                </div>
              )}
              {clerk.hours && (
                <div>
                  <dt className="font-comic tracking-wide text-lg">Hours</dt>
                  <dd>{clerk.hours}</dd>
                </div>
              )}
              {clerk.closedBeforeElection && (
                <div>
                  <dt className="font-comic tracking-wide text-lg">Around elections</dt>
                  <dd>{clerk.closedBeforeElection}</dd>
                </div>
              )}
            </dl>
            <p className="mt-3 text-sm">
              The clerk handles voter registration, absentee and early ballots, and your town&apos;s warning.
            </p>
            <SourceNote sources={clerk.sources} />
          </Panel>

          <Panel tone="yellow" id="other-town">
            <TownPicker />
          </Panel>
        </div>
      </div>
    </main>
  );
}
