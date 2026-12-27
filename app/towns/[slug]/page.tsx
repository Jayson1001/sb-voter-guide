import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import TownPicker from "@/components/TownPicker";
import { Contours, Correction, FoundIn, Label, Note, SectionHeading } from "@/components/vt/Vt";
import { districts, getDistrict, getTown, towns, type Address, type Source, type Town } from "@/lib/towns";
import { SITE_NAME } from "@/lib/area";
import { MY_VOTER_PAGE, SOS_TOWN_MEETING, TOWN_GUIDES, TOWN_MEETING_DAY } from "@/lib/elections";

export const dynamicParams = false;

export function generateStaticParams() {
  return towns.map((t) => ({ slug: t.slug }));
}

export function generateMetadata({ params }: { params: { slug: string } }): Metadata {
  const t = getTown(params.slug);
  if (!t) return {};
  return {
    title: `${t.name}, VT: Town Meeting Day, who represents you, who to call | ${SITE_NAME}`,
    description: `${t.name} (${t.county} County): what happens on Town Meeting Day (${TOWN_MEETING_DAY.label}), who represents ${t.name} in Montpelier, and how to reach the ${clerkTitle(t)}.`,
  };
}

const HOUSE_SEATS = districts.house.reduce((n, d) => n + d.members, 0);
const SENATE_SEATS = districts.senate.reduce((n, d) => n + d.members, 0);

const clerkTitle = (t: Town) => (t.clerk.title ?? (t.type === "city" ? "City Clerk" : "Town Clerk")).replace(/\s+/g, " ");
const placeWord = (t: Town) => (t.type === "city" ? "city" : "town");
const plural = (n: number, one: string, many: string) => `${n} ${n === 1 ? one : many}`;
const numberWord = (n: number) => ["no", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine", "ten"][n] ?? String(n);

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

/** Plain sentences about where the town sits in the House and Senate. */
function legislatureSentences(t: Town) {
  const body = { house: "Vermont House", senate: "Vermont Senate" };
  const member = { house: ["representative", "representatives"], senate: ["senator", "senators"] };
  const one = (chamber: "house" | "senate", subject = `${t.name} is`) => {
    const d = t[chamber].districts[0];
    const others = (getDistrict(chamber, d.id)?.towns.length ?? 1) - 1;
    const shared = others > 0 ? `, shared with ${plural(others, "other town", "other towns")}` : `, which covers only ${t.name}`;
    const [m1, m2] = member[chamber];
    return `${subject} in one ${body[chamber]} district, ${d.id}${shared}. It elects ${numberWord(d.members)} ${d.members === 1 ? m1 : m2}.`;
  };
  const splitCount = (chamber: "house" | "senate") => `${numberWord(t[chamber].districts.length)} ${body[chamber]} districts`;
  if (t.house.split && t.senate.split) {
    return `${t.name} is split across ${splitCount("house")} and ${splitCount("senate")}, so which ones you're in depends on your address.`;
  }
  const splitOne = (chamber: "house" | "senate") =>
    `${t.name} is split across ${splitCount(chamber)}, so which one you're in depends on your address.`;
  return [
    t.house.split ? splitOne("house") : one("house"),
    t.senate.split ? splitOne("senate") : one("senate", t.house.split ? `${t.name} is` : "It's also"),
  ].join(" ");
}

function DistrictList({ t, chamber }: { t: Town; chamber: "house" | "senate" }) {
  const c = t[chamber];
  const seatsEach = new Set(c.districts.map((d) => d.members));
  const seatNote =
    seatsEach.size === 1
      ? ` · ${plural([...seatsEach][0], "seat", "seats")}${c.districts.length > 1 ? " each" : ""}`
      : "";
  return (
    <div>
      <Label as="h3" className="text-vt-muted font-semibold mb-2">
        {chamber === "house" ? "Vermont House" : "Vermont Senate"}
        {seatNote}
      </Label>
      <ul className="font-cond font-bold uppercase text-2xl">
        {c.districts.map((d, i) => (
          <li
            key={d.id}
            className={`flex items-baseline justify-between gap-3 py-1.5 ${i < c.districts.length - 1 ? "border-b border-dotted border-vt-rule" : ""}`}
          >
            <span>
              {d.id}
              {seatsEach.size > 1 && (
                <span className="font-barlow font-normal normal-case text-base text-vt-muted"> ({plural(d.members, "seat", "seats")})</span>
              )}
            </span>
            <a
              href={d.mapUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center min-h-[44px] -my-2 px-2 -mr-2 font-mono font-normal text-xs underline text-vt-forest hover:text-vt-brown"
            >
              Map (PDF)<span className="sr-only"> of {d.id}</span>
            </a>
          </li>
        ))}
      </ul>
    </div>
  );
}

/** Every source used on the page, once each, with what we took from it. */
function sourceRows(t: Town) {
  const rows = new Map<string, { source: Source; what: string[] }>();
  const add = (sources: Source[], what: string) => {
    for (const s of sources) {
      const row = rows.get(s.url) ?? rows.set(s.url, { source: s, what: [] }).get(s.url)!;
      if (!row.what.includes(what)) row.what.push(what);
    }
  };
  add(TOWN_MEETING_DAY.sources, "Town Meeting Day date");
  add([SOS_TOWN_MEETING], "How Town Meeting Day voting works");
  add(t.house.sources, "House districts");
  add(t.senate.sources, "Senate districts");
  t.corrections.forEach((c) => add(c.sources, `Checking the ${c.chamber === "house" ? "House" : "Senate"} districts`));
  add(t.clerk.sources, "Clerk's name, contact details and hours; county");
  if (t.house.split || t.senate.split) add([MY_VOTER_PAGE], "Looking up your exact district by address");
  return [...rows.values()];
}

export default function TownPage({ params }: { params: { slug: string } }) {
  const t = getTown(params.slug);
  if (!t) notFound();
  const guide = TOWN_GUIDES[t.slug];
  const split = t.house.split || t.senate.split;
  const { clerk } = t;
  const title = clerkTitle(t);

  return (
    <>
      <header className="relative overflow-hidden bg-vt-forest text-white">
        <Contours />
        <div className="relative max-w-6xl mx-auto px-5 sm:px-7 pt-5 sm:pt-6 pb-8 sm:pb-12">
          <nav aria-label="Breadcrumb" className="font-mono text-xs text-vt-gold-light">
            <Link href="/towns" className="underline hover:text-white">All towns</Link>
            <span aria-hidden="true"> / </span>
            <span>{t.county} County</span>
          </nav>
          <div className="mt-7 sm:mt-14 flex flex-wrap items-end justify-between gap-6 sm:gap-7">
            <div className="min-w-0 flex-[1_1_520px]">
              <Label className="text-vt-gold-light">
                {t.county} County · {t.type === "city" ? "City" : "Town"}
              </Label>
              <h1 className="mt-2 font-cond font-extrabold uppercase leading-[0.86] text-[52px] sm:text-8xl lg:text-[108px] break-words text-balance">
                {t.name}
              </h1>
              {t.aliases.length > 0 && <p className="mt-2 text-vt-gold-light">Also written {t.aliases.join(", ")}</p>}
              {guide && (
                <Link
                  href={guide.href}
                  className="inline-flex items-center min-h-[48px] mt-5 sm:mt-6 px-5 py-3 bg-vt-gold text-vt-ink font-semibold rounded hover:bg-vt-gold-light focus:outline-none focus-visible:ring-4 focus-visible:ring-white/60"
                >
                  Read {guide.label} →
                </Link>
              )}
            </div>
            <div className="w-full sm:w-auto sm:flex-[0_1_280px] border border-vt-gold-light/55 bg-vt-forest/60 px-5 py-4">
              <Label className="text-vt-gold-light">Town Meeting Day</Label>
              <p className="mt-1.5 font-cond font-extrabold uppercase text-[34px] sm:text-[44px] leading-[0.95]">
                {TOWN_MEETING_DAY.label.split(", ")[0]},
                <br />
                {TOWN_MEETING_DAY.label.split(", ").slice(1).join(", ")}
              </p>
            </div>
          </div>
        </div>
      </header>

      {/* Phone shortcuts: the two things most people came for. */}
      <nav aria-label="Shortcuts" className="lg:hidden bg-vt-panel border-b border-vt-rule">
        <div className="max-w-6xl mx-auto px-4 py-3 grid grid-cols-2 gap-3">
          {clerk.phone ? (
            <a
              href={telHref(clerk.phone)}
              className="flex items-center justify-center min-h-[48px] px-3 rounded bg-vt-forest text-white font-semibold text-center leading-tight"
            >
              Call the {title}
            </a>
          ) : (
            <a
              href="#clerk-card"
              className="flex items-center justify-center min-h-[48px] px-3 rounded bg-vt-forest text-white font-semibold text-center leading-tight"
            >
              Contact the {title}
            </a>
          )}
          <a
            href={split ? MY_VOTER_PAGE.url : "#districts"}
            {...(split ? { target: "_blank", rel: "noopener noreferrer" } : {})}
            className="flex items-center justify-center min-h-[48px] px-3 rounded border border-vt-forest text-vt-forest bg-white font-semibold text-center leading-tight"
          >
            {split ? "Find your district" : "Your districts"}
          </a>
        </div>
      </nav>

      <main className="max-w-6xl mx-auto px-4 sm:px-7 py-8 sm:py-14 grid gap-y-10 sm:gap-y-11 lg:gap-x-14 lg:grid-cols-[minmax(0,1fr)_320px]">
        <section aria-labelledby="happens" className="min-w-0 lg:col-start-1 lg:row-start-1">
          <SectionHeading n="01" id="happens">What happens on March&nbsp;2</SectionHeading>
          <p className="text-lg leading-relaxed max-w-[64ch]">
            {t.name} elects its local officials and votes on its budget and other local questions. Vermont towns vote
            at a floor meeting, on a paper ballot, or both. The {placeWord(t)}&apos;s official notice of the vote, called
            the warning, lists everything being decided and when and where to vote. The {title} can tell you where to
            find it.
          </p>
          <FoundIn sources={[...TOWN_MEETING_DAY.sources, SOS_TOWN_MEETING]} />
        </section>

        <section aria-labelledby="represents" id="districts" className="min-w-0 lg:col-start-1 lg:row-start-2 scroll-mt-4">
          <SectionHeading n="02" id="represents">Who represents you in Montpelier</SectionHeading>
          <p className="text-lg leading-relaxed max-w-[64ch]">
            Vermont&apos;s Legislature has {HOUSE_SEATS} members in the House and {SENATE_SEATS} in the Senate.{" "}
            {legislatureSentences(t)}
          </p>
          {split && (
            <Note className="mt-5">
              <strong>Find your exact district</strong> by address on{" "}
              <a href={MY_VOTER_PAGE.url} target="_blank" rel="noopener noreferrer" className="underline font-semibold text-vt-forest">
                My Voter Page
              </a>
              , or ask the {title}.
            </Note>
          )}
          {t.note && <Note className="mt-5">{t.note}</Note>}
          <div className="mt-6 grid gap-7 sm:grid-cols-2">
            <div>
              <DistrictList t={t} chamber="house" />
              <FoundIn sources={t.house.sources} />
            </div>
            <div>
              <DistrictList t={t} chamber="senate" />
              <FoundIn sources={t.senate.sources} />
            </div>
          </div>
          <p className="mt-5 text-[0.97rem] text-vt-muted">
            Legislators are elected in November of even-numbered years. The next election for these seats is in 2028.
          </p>
          {t.corrections.map((c) => (
            <Correction key={c.chamber} text={c.text} sources={c.sources} />
          ))}
        </section>

        <aside aria-labelledby="clerk" id="clerk-card" className="min-w-0 self-start bg-white border border-vt-rule px-5 sm:px-6 pt-5 sm:pt-6 pb-5 lg:col-start-2 lg:row-start-1 lg:row-span-2 scroll-mt-4">
          <Label className="text-vt-brown font-semibold">Who to call with questions</Label>
          <h2 id="clerk" className="mt-1 font-cond font-bold uppercase text-[34px] leading-none">
            {clerk.name ?? `The ${title}`}
          </h2>
          <p className="mt-1.5 text-vt-muted">
            {clerk.name ? `${title}. ` : ""}Handles voter registration, absentee and early ballots, and the {placeWord(t)}&apos;s warning.
          </p>
          <dl className="mt-4 flex flex-col gap-3 text-base leading-normal">
            {clerk.phone && (
              <div>
                <Label as="dt" className="text-vt-muted text-xs">Phone</Label>
                <dd><a href={telHref(clerk.phone)} className="font-semibold underline text-vt-forest">{clerk.phone}</a></dd>
              </div>
            )}
            {clerk.email && (
              <div>
                <Label as="dt" className="text-vt-muted text-xs">Email</Label>
                <dd className="break-all"><a href={`mailto:${clerk.email}`} className="underline text-vt-forest">{clerk.email}</a></dd>
              </div>
            )}
            {clerk.office && (
              <div>
                <Label as="dt" className="text-vt-muted text-xs">Office</Label>
                <dd><AddressLines a={clerk.office} /></dd>
              </div>
            )}
            {clerk.mailing && !sameAddress(clerk.office, clerk.mailing) && (
              <div>
                <Label as="dt" className="text-vt-muted text-xs">Mailing address</Label>
                <dd><AddressLines a={clerk.mailing} /></dd>
              </div>
            )}
            {clerk.hours && (
              <div>
                <Label as="dt" className="text-vt-muted text-xs">Hours</Label>
                <dd>{clerk.hours}</dd>
              </div>
            )}
            {clerk.closedBeforeElection && (
              <div>
                <Label as="dt" className="text-vt-muted text-xs">Around elections</Label>
                <dd>{clerk.closedBeforeElection}</dd>
              </div>
            )}
          </dl>
          <FoundIn sources={clerk.sources} />
        </aside>

        <section aria-labelledby="sources" className="min-w-0 lg:col-start-1 lg:row-start-3">
          <SectionHeading n="03" id="sources">Where this information comes from</SectionHeading>
          <p className="text-lg leading-relaxed max-w-[64ch] mb-3">Everything on this page comes from these official sources.</p>
          <ul className="border-t-2 border-vt-ink">
            {sourceRows(t).map(({ source, what }) => (
              <li key={source.url} className="border-b border-vt-rule py-3">
                <a href={source.url} target="_blank" rel="noopener noreferrer" className="underline text-vt-forest hover:text-vt-brown break-words">
                  {source.title}
                </a>
                {source.listUpdated && <span className="text-vt-muted"> (list updated {source.listUpdated})</span>}
                <p className="mt-1 text-[0.95rem] text-vt-muted">
                  <span className="font-mono text-xs uppercase tracking-[0.04em]">Used for:</span> {what.join("; ")}
                </p>
              </li>
            ))}
          </ul>
        </section>
        <div className="min-w-0 self-start bg-vt-panel border border-vt-rule px-5 sm:px-6 py-5 lg:col-start-2 lg:row-start-3">
          <TownPicker label="Look up another town" />
        </div>
      </main>
    </>
  );
}
