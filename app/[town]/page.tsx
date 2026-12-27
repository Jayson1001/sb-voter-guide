import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import type { GeneralRace } from "@/components/GeneralRaceCard";
import { ArrowRightIcon, Body, Card, CheckIcon, Ext, GapsNote, GuideFooter, QuestionCard, Section, Sources, StatusChip, Wave, buttonClass } from "@/components/guide/Guide";
import ballotMeasures from "@/data/ballot-measures.json";
import generalRaces from "@/data/general-races.json";
import { TOWN_MEETING_DAY } from "@/lib/elections";
import { getGuide, guidePages, guideParams, type GuideSource } from "@/lib/guides";
import { MVP_URL, SOS_REGISTRATION, SOS_RESULTS, dayDate, clerkTitle, guideMetadata, isLegislative, isPartial, localVote2026, placeWord, termEnd, uniqueSources } from "@/lib/guideText";

export const dynamicParams = false;
export const generateStaticParams = () => guideParams();

export function generateMetadata({ params }: { params: { town: string } }): Metadata {
  const g = getGuide(params.town);
  if (!g) return {};
  return guideMetadata(
    g,
    "",
    `${g.name} Voter Guide`,
    `The full ${g.name}, Vermont guide: November 3, 2026 results, who represents you, budgets, how to vote, and what's next on Town Meeting Day, March 2, 2027.`
  );
}

const statewide = generalRaces as unknown as Record<"statewide" | "federal", GeneralRace[]>;
const count = (r: GeneralRace) => `${r.candidates.length} ${r.candidates.length === 1 ? "candidate" : "candidates"}`;

export default function TownHome({ params }: { params: { town: string } }) {
  const g = getGuide(params.town);
  if (!g) notFound();
  const base = `/${g.slug}`;
  const pages = guidePages(g);
  const hasResults = pages.includes("results");
  const vote26 = localVote2026(g);
  const next = g.townMeeting2027;
  const place = placeWord(g);
  const { localQuestions, justicesOfThePeace: jp } = g.general;

  const onBallot = [
    ...[...statewide.statewide, ...statewide.federal].map((r) => `${r.shortName}: ${count(r)}`),
    ...g.general.stateSenate.map((r) => `State Senate, ${r.district}: ${count(r)}, ${r.seats} ${r.seats === 1 ? "seat" : "seats"}`),
    ...g.general.stateHouse.map((r) => `State House, ${r.district}: ${count(r)}, ${r.seats} ${r.seats === 1 ? "seat" : "seats"}`),
    "Chittenden County: State's Attorney, Sheriff, High Bailiff, Assistant Judges, Probate Judge",
    ...(jp.candidates.length ? [`Justices of the Peace: ${jp.candidates.length} candidates${jp.seats ? ` for ${jp.seats} seats` : ""}`] : []),
    ...ballotMeasures.measures.map((m) => `${m.number}: ${m.title}`),
    ...localQuestions.map((q) => q.title),
  ];

  const winners = g.general.results.filter((c) => isLegislative(c) && !isPartial(c) && c.rows.some((r) => r.won));

  const dates: { date: string; event: string; note?: string; href?: string; past?: boolean; sources?: GuideSource[] }[] = [
    { date: "2026-08-11", event: "Vermont primary election", past: true, note: "Each party picked its November nominees.", href: hasResults ? `${base}/results#primary` : undefined },
    { date: "2026-11-03", event: "Vermont general election", past: true, note: "Voters filled state, county and local offices and voted on two constitutional amendments.", href: hasResults ? `${base}/results#november` : undefined },
    ...next.dates,
    ...(next.dates.some((d) => d.date === TOWN_MEETING_DAY.iso) ? [] : [{ date: TOWN_MEETING_DAY.iso, event: "Town Meeting Day" }]),
  ].sort((a, b) => a.date.localeCompare(b.date));

  const past = [
    { id: "november", title: "November 3, 2026 general election", show: g.general.results.length + localQuestions.length > 0, note: localQuestions.length ? "State, county and local races, plus local questions" : "State, county and local races" },
    { id: "primary", title: "August 11, 2026 primary", show: g.primary.results.length + g.primary.localQuestions.length > 0, note: "Contested legislative primaries and statewide nominees" },
    { id: "local-vote", title: `${vote26.date} ${vote26.name}`, show: g.townMeeting2026.officers.length + g.townMeeting2026.questions.length > 0, note: "Local offices, budgets and other questions" },
  ].filter((p) => p.show);

  return (
    <main className="min-h-screen bg-pattern">
      <header className="relative overflow-hidden bg-gradient-to-br from-sage-600 to-sage-800">
        <div className="relative max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 pt-12 sm:pt-16 pb-16 sm:pb-24 text-center">
          {hasResults && (
            <Link href={`${base}/results`} className="inline-flex items-center bg-terracotta-700 hover:bg-terracotta-800 text-white rounded-2xl px-6 py-3 mb-6 shadow-lg ring-4 ring-white/25 transition-colors">
              <span className="text-left">
                <span className="block font-display text-2xl sm:text-3xl font-bold">Election Results &rarr;</span>
                <span className="block text-sm sm:text-base">What {g.name} decided on November 3</span>
              </span>
            </Link>
          )}
          <h1 className="font-display text-4xl sm:text-5xl font-bold text-white mb-4 tracking-tight text-balance">
            {g.name} <span className="block text-cream-200">Voter Guide 2026</span>
          </h1>
          <p className="text-cream-100 text-lg sm:text-xl max-w-2xl mx-auto leading-relaxed">
            The November 3 general election is over. Next up: Town Meeting Day on {TOWN_MEETING_DAY.label}.
          </p>
        </div>
        <Wave />
      </header>

      <Body>
        <section className="bg-gradient-to-br from-sage-600 to-sage-700 rounded-2xl p-6 sm:p-8 mb-8 text-white shadow-soft">
          <h2 className="font-display text-2xl sm:text-3xl font-bold mb-2">The November 3 general election is over</h2>
          <p className="text-sm sm:text-base leading-relaxed">
            {hasResults && <>We&apos;ve collected the results for {g.name}&apos;s own races, and each one says whether the count is official. </>}
            For statewide results, see the{" "}
            <Ext href={SOS_RESULTS.url} className="underline hover:text-cream-200">Secretary of State</Ext>.
          </p>
          <p className="text-sm sm:text-base leading-relaxed mt-3">
            <strong>Next up: Town Meeting Day, {TOWN_MEETING_DAY.label}.</strong> Vermont has no registration deadline, so you
            can register any time, including that day at the polls.
          </p>
          <div className="flex flex-wrap gap-3 mt-5">
            <Link href={`${base}/general`} className="inline-flex items-center gap-2 bg-white text-sage-700 hover:bg-cream-100 px-5 py-2.5 rounded-lg font-semibold text-sm transition-colors">
              What was on the ballot <ArrowRightIcon />
            </Link>
            {[
              { href: `${base}/how-to-vote`, label: "How to vote" },
              ...(pages.includes("budget") ? [{ href: `${base}/budget`, label: "Budgets" }] : []),
            ].map((l) => (
              <Link key={l.href} href={l.href} className="inline-flex items-center gap-2 bg-sage-800 hover:bg-sage-900 text-white border border-white/30 px-5 py-2.5 rounded-lg font-medium text-sm transition-colors">
                {l.label} <ArrowRightIcon />
              </Link>
            ))}
            {g.links.results && (
              <Ext href={g.links.results} className="inline-flex items-center gap-2 bg-sage-800 hover:bg-sage-900 text-white border border-white/30 px-5 py-2.5 rounded-lg font-medium text-sm transition-colors">
                Official results source <ArrowRightIcon />
              </Ext>
            )}
          </div>
        </section>

        <Card className="mb-8">
          <h2 className="font-display text-xl font-bold text-warmgray-800">How {g.name} votes</h2>
          <p className="text-warmgray-700 leading-relaxed mt-2">{g.overview.text}</p>
          <Sources sources={g.overview.sources} />
        </Card>

        <div className="bg-white rounded-2xl shadow-soft overflow-hidden mb-8">
          <div className="bg-gradient-to-br from-sage-600 to-sage-700 p-6 text-white">
            <h2 className="font-display text-2xl font-bold">General Election Guide</h2>
            <p className="text-sm mt-1">Every race on the November 3 ballot, and who ran</p>
          </div>
          <div className="p-6">
            <ul className="grid sm:grid-cols-2 gap-x-6 gap-y-2">
              {onBallot.map((x) => (
                <li key={x} className="flex items-start gap-2 text-sm text-warmgray-700">
                  <span className="mt-0.5 flex-shrink-0 w-4 h-4 bg-sage-100 text-sage-700 rounded-full flex items-center justify-center"><CheckIcon /></span>
                  {x}
                </li>
              ))}
            </ul>
            <div className="mt-4 pt-4 border-t border-warmgray-100 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
              <Sources className="" sources={uniqueSources([generalRaces.candidateSource], g.general.sampleBallots.slice(0, 1))} />
              <Link href={`${base}/general`} className={`${buttonClass} flex-shrink-0 self-start`}>See every race <ArrowRightIcon /></Link>
            </div>
          </div>
        </div>

        {winners.length > 0 && (
          <Section title="Elected to the Legislature on November 3" sub={`Winners in the districts that include ${g.name}. You vote in one Senate and one House district, based on your address.`}>
            <Card>
              <dl className="divide-y divide-warmgray-100">
                {winners.map((c) => (
                  <div key={c.contest} className="py-2.5 first:pt-0 sm:grid sm:grid-cols-[minmax(0,5fr)_minmax(0,6fr)] gap-4 text-sm">
                    <dt className="text-warmgray-600">{c.contest.replace(/\s*\([^)]*\)\s*$/, "")}{c.status === "unofficial" && <> <StatusChip status={c.status} /></>}</dt>
                    <dd className="font-semibold text-warmgray-800">{c.rows.filter((r) => r.won).map((r) => r.name).join(", ")}</dd>
                  </div>
                ))}
              </dl>
              <Sources sources={uniqueSources(...winners.map((c) => c.sources))} />
              <Link href={`${base}/results#november`} className={`${buttonClass} mt-4`}>See the vote counts <ArrowRightIcon /></Link>
            </Card>
          </Section>
        )}

        {localQuestions.length > 0 && (
          <Section title={`${g.name} questions on the November 3 ballot`}>
            <div className="grid md:grid-cols-2 gap-5 items-start">{localQuestions.map((q) => <QuestionCard key={q.title} q={q} />)}</div>
          </Section>
        )}

        <Section title="Key dates">
          <Card>
            <ol className="relative border-l-2 border-warmgray-100 ml-3 space-y-5">
              {dates.map((d) => {
                const main = d.date === TOWN_MEETING_DAY.iso;
                return (
                  <li key={d.date + d.event} className="ml-6 relative">
                    <span aria-hidden="true" className={`absolute -left-[34px] top-1.5 w-4 h-4 rounded-full ring-4 ring-white ${main ? "bg-terracotta-500" : d.past ? "bg-warmgray-200" : "bg-sage-300"}`} />
                    <p className="font-display font-bold text-warmgray-800">
                      {dayDate(d.date)}
                      {main && <span className="ml-2 text-xs font-body bg-terracotta-100 text-terracotta-800 px-2 py-0.5 rounded-full font-semibold whitespace-nowrap">Next election</span>}
                    </p>
                    <p className="text-sm text-warmgray-700 mt-0.5">{d.event}{d.past && " (done)"}</p>
                    {d.note && (
                      <p className="text-xs text-warmgray-600 mt-1">
                        {d.note}{d.href && <> <Link href={d.href} className="underline text-sage-700 hover:text-sage-900">See the results</Link></>}
                      </p>
                    )}
                  </li>
                );
              })}
            </ol>
            <Sources className="mt-5" sources={uniqueSources(next.sources, TOWN_MEETING_DAY.sources)} />
          </Card>
        </Section>

        <Section id="march-2027" title="Coming up on March 2, 2027" sub={next.notes}>
          <div className="grid md:grid-cols-2 gap-5 items-start">
            {next.seatsUp.length > 0 && (
              <Card>
                <h3 className="font-display text-base font-bold text-warmgray-800">Seats up for election</h3>
                <ul className="mt-2 space-y-1.5 text-sm text-warmgray-700">
                  {next.seatsUp.map((s, i) => (
                    <li key={i}>
                      <strong className="font-semibold">{s.office}</strong>
                      {s.ward && `, ${s.ward}`}
                      {s.termYears && <span className="text-warmgray-600"> ({s.termYears}-year term)</span>}
                    </li>
                  ))}
                </ul>
              </Card>
            )}
            {next.knownQuestions.length > 0 && (
              <Card>
                <h3 className="font-display text-base font-bold text-warmgray-800">Questions expected so far</h3>
                <ul className="mt-2 space-y-3 text-sm text-warmgray-700">
                  {next.knownQuestions.map((q) => (
                    <li key={q.title}>
                      <strong className="font-semibold">{q.title}.</strong> {q.summary}
                    </li>
                  ))}
                </ul>
              </Card>
            )}
          </div>
          <p className="text-sm text-warmgray-600 mt-3">The {place}&apos;s official notice, called the warning, will list everything on the ballot.</p>
          <Sources sources={next.sources} />
        </Section>

        <Section title={`Voting in ${g.name}`}>
          <Card>
            <dl className="grid sm:grid-cols-2 gap-5 text-sm">
              <div>
                <dt className="font-semibold text-warmgray-800">Where to vote</dt>
                <dd className="text-warmgray-700 mt-1">
                  {g.voting.pollingPlaces.length === 1
                    ? `${g.voting.pollingPlaces[0].name}, ${g.voting.pollingPlaces[0].address}`
                    : g.voting.pollingPlaces.length > 1
                      ? `${g.voting.pollingPlaces.length} polling places. Yours depends on your address.`
                      : `Ask the ${clerkTitle(g)}.`}{" "}
                  <Ext href={MVP_URL}>Confirm yours</Ext> before you go.
                </dd>
              </div>
              {g.voting.hours && (
                <div>
                  <dt className="font-semibold text-warmgray-800">Polling hours</dt>
                  <dd className="text-warmgray-700 mt-1">{g.voting.hours}</dd>
                </div>
              )}
              <div>
                <dt className="font-semibold text-warmgray-800">Registration</dt>
                <dd className="text-warmgray-700 mt-1">
                  No deadline. <Ext href={MVP_URL}>Register online</Ext>, or at the polls on election day.
                </dd>
              </div>
              <div>
                <dt className="font-semibold text-warmgray-800">Your districts</dt>
                <dd className="text-warmgray-700 mt-1"><Ext href={MVP_URL}>Look them up on My Voter Page</Ext>.</dd>
              </div>
            </dl>
            <Sources sources={uniqueSources(g.voting.sources, [SOS_REGISTRATION])} />
            <Link href={`${base}/how-to-vote`} className={`${buttonClass} mt-4`}>Full voting guide <ArrowRightIcon /></Link>
          </Card>
        </Section>

        <Section title={`Who runs ${g.name}`} sub={`${g.governingBody.name}, as of ${dayDate(g.governingBody.asOf).replace(/^\w+, /, "")}.`}>
          <Card>
            <table className="w-full text-sm">
              <caption className="sr-only">{g.governingBody.name} members</caption>
              <thead>
                <tr className="text-xs text-warmgray-600 text-left">
                  <th scope="col" className="font-semibold py-1.5 pr-3">Name</th>
                  <th scope="col" className="font-semibold py-1.5 pr-3">Role</th>
                  <th scope="col" className="font-semibold py-1.5">Term ends</th>
                </tr>
              </thead>
              <tbody>
                {g.governingBody.members.map((m) => (
                  <tr key={m.name} className="border-t border-warmgray-100 align-top">
                    <th scope="row" className="text-left font-semibold text-warmgray-800 py-2 pr-3">{m.name}</th>
                    <td className="text-warmgray-700 py-2 pr-3">{[m.role ?? "Member", m.ward].filter(Boolean).join(", ")}</td>
                    <td className="text-warmgray-700 py-2">{m.termEnds ? termEnd(m.termEnds) : "Not confirmed"}</td>
                  </tr>
                ))}
              </tbody>
            </table>
            <Sources sources={g.governingBody.sources} />
          </Card>
        </Section>

        {past.length > 0 && (
          <Section title="Past results">
            <ul className="space-y-3">
              {past.map((p) => (
                <li key={p.id} className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 bg-white rounded-xl shadow-soft p-4">
                  <div>
                    <p className="font-semibold text-warmgray-800">{p.title}</p>
                    <p className="text-warmgray-600 text-sm">{p.note}</p>
                  </div>
                  <Link href={`${base}/results#${p.id}`} className={`${buttonClass} flex-shrink-0 self-start`}>
                    View results<span className="sr-only">: {p.title}</span> <ArrowRightIcon />
                  </Link>
                </li>
              ))}
            </ul>
          </Section>
        )}

        <GapsNote g={g} />
        <GuideFooter g={g} />
      </Body>
    </main>
  );
}
