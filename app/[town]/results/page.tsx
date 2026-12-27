import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Body, Card, ContestCard, Ext, GapsNote, GuideFooter, Hero, QuestionCard, Sources } from "@/components/guide/Guide";
import primaryResults from "@/data/primary-results.json";
import { getGuide, guideParams, type ContestResult, type GuideSource, type LocalQuestion } from "@/lib/guides";
import { SOS_RESULTS, fmt, guideMetadata, isPartial, localVote2026, notSouthBurlington, uniqueSources } from "@/lib/guideText";

export const dynamicParams = false;
export const generateStaticParams = () => guideParams("results");

export function generateMetadata({ params }: { params: { town: string } }): Metadata {
  const g = getGuide(params.town);
  if (!g) return {};
  const v = localVote2026(g);
  return guideMetadata(
    g,
    "results",
    `${g.name} election results 2026`,
    `Results for ${g.name}, Vermont: the November 3, 2026 general election, the August 11 primary and the ${v.date} ${v.name}, with sources.`
  );
}

// Statewide and county primaries are the same for every town. Only the
// whole-state and whole-county totals are used here, never the South
// Burlington columns in the same file.
type SharedRace = {
  shortName: string;
  scopeLabel: string;
  contests: { party: string; note: string | null; candidates: { name: string; votesStatewide: number | null; winner: boolean; writeIn: boolean }[] }[];
  sources: GuideSource[];
};
const sharedPrimaries = Object.values(primaryResults.races as unknown as Record<string, SharedRace>).filter(
  (r) => r.scopeLabel === "Statewide" || r.scopeLabel === "Chittenden County"
);

function Nominees() {
  return (
    <Card>
      <h3 className="font-display text-base font-bold text-warmgray-800">Statewide and county nominees</h3>
      <p className="text-sm text-warmgray-600 mt-1 mb-3">Statewide or countywide totals, the same for every town. Official.</p>
      <table className="w-full text-sm">
        <caption className="sr-only">Who won each party&apos;s nomination for statewide and county offices on August 11, 2026</caption>
        <thead>
          <tr className="text-xs text-warmgray-600 text-left">
            <th scope="col" className="font-semibold py-1.5 pr-3">Office</th>
            <th scope="col" className="font-semibold py-1.5 pr-3">Nominee</th>
            <th scope="col" className="font-semibold py-1.5 text-right">Votes</th>
          </tr>
        </thead>
        <tbody>
          {sharedPrimaries.flatMap((r) =>
            r.contests.flatMap((c) =>
              c.candidates.filter((x) => x.winner).map((x) => (
                <tr key={r.shortName + c.party + x.name} className="border-t border-warmgray-100 align-top">
                  <th scope="row" className="text-left font-normal py-2 pr-3 text-warmgray-700">
                    {r.shortName} <span className="block text-xs text-warmgray-600">{c.party}</span>
                  </th>
                  <td className="py-2 pr-3 font-semibold text-warmgray-800">
                    {x.name}{x.writeIn && <span className="font-normal text-warmgray-600"> (write-in)</span>}
                    {c.note?.includes("later withdrew") && <span className="font-normal text-warmgray-600"> (later withdrew)</span>}
                  </td>
                  <td className="py-2 text-right tabular-nums text-warmgray-700">{x.votesStatewide === null ? "Not found" : fmt(x.votesStatewide)}</td>
                </tr>
              ))
            )
          )}
        </tbody>
      </table>
      <ul className="mt-3 space-y-1 text-xs text-warmgray-700 list-disc pl-5">
        {sharedPrimaries.flatMap((r) => r.contests.flatMap((c) => (c.note ? [<li key={r.shortName + c.party}>{r.shortName}: {c.note}</li>] : [])))}
      </ul>
      <Sources sources={uniqueSources(...sharedPrimaries.map((r) => r.sources)).filter(notSouthBurlington)} />
    </Card>
  );
}

const Contests = ({ list, wonLabel }: { list: ContestResult[]; wonLabel?: string }) => (
  <div className="grid md:grid-cols-2 gap-5 items-start">{list.map((c) => <ContestCard key={c.contest + c.scope} c={c} wonLabel={wonLabel} />)}</div>
);
const Questions = ({ list }: { list: LocalQuestion[] }) => (
  <div className="grid md:grid-cols-2 gap-5 items-start mb-5">{list.map((q) => <QuestionCard key={q.title} q={q} />)}</div>
);

function Turnout({ t, sources }: { t: { ballotsCast: number | null; registered: number | null } | null; sources: GuideSource[] }) {
  if (t?.ballotsCast == null) return null;
  return (
    <Card className="mb-5">
      <p className="text-warmgray-800">
        <strong className="font-display text-2xl">{fmt(t.ballotsCast)}</strong> ballots cast
        {t.registered !== null && <> out of {fmt(t.registered)} registered voters ({((100 * t.ballotsCast) / t.registered).toFixed(1)}%)</>}
      </p>
      <Sources sources={sources} className="mt-1" />
    </Card>
  );
}

const Heading = ({ id, title, children }: { id: string; title: string; children: React.ReactNode }) => (
  <div id={id} className="scroll-mt-20 mb-4">
    <h2 className="font-display text-2xl font-bold text-warmgray-800">{title}</h2>
    <p className="text-sm text-warmgray-600 mt-1 max-w-3xl">{children}</p>
  </div>
);

export default function TownResults({ params }: { params: { town: string } }) {
  const g = getGuide(params.town);
  if (!g) notFound();
  const n = g.general;
  const p = g.primary;
  const t = g.townMeeting2026;
  const v = localVote2026(g);
  const show = {
    november: n.results.length + n.localQuestions.length > 0,
    primary: p.results.length + p.localQuestions.length > 0,
    local: t.officers.length + t.questions.length > 0,
  };
  const jump = [
    show.november && { id: "november", label: "November 3 general election" },
    show.primary && { id: "primary", label: "August 11 primary" },
    show.local && { id: "local-vote", label: `${v.date} ${v.name}` },
  ].filter((x): x is { id: string; label: string } => !!x);

  return (
    <main className="min-h-screen bg-pattern">
      <Hero g={g} title={`${g.name} election results`} sub="How the 2026 elections came out, with a source for every count.">
        <nav aria-label="Elections on this page" className="mt-5">
          <ul className="flex flex-wrap gap-2">
            {jump.map((j) => (
              <li key={j.id}><a href={`#${j.id}`} className="inline-block bg-white text-sage-700 hover:bg-cream-100 px-4 py-2 rounded-lg text-sm font-semibold">{j.label}</a></li>
            ))}
          </ul>
        </nav>
      </Hero>
      <Body>
        {show.november && (
          <section className="mb-12">
            <Heading id="november" title="November 3, 2026 general election">
              &ldquo;Whole district&rdquo; counts decide a race. Counts labeled with a town&apos;s name and &ldquo;only&rdquo; show how that town voted.{" "}
              {n.results.some((c) => isPartial(c) && c.rows.some((r) => r.won)) && <>&ldquo;Won overall&rdquo; marks who won the full race, even if {g.name} voted differently.{" "}</>}
              For statewide winners, see the <Ext href={SOS_RESULTS.url}>Secretary of State&apos;s results</Ext>.
            </Heading>
            <Turnout t={n.turnout} sources={n.turnout?.sources ?? []} />
            {n.localQuestions.length > 0 && <Questions list={n.localQuestions} />}
            <Contests list={n.results} />
          </section>
        )}

        {show.primary && (
          <section className="mb-12">
            <Heading id="primary" title="August 11, 2026 primary">
              Each party picked its November nominees. We list the contested legislative primaries we found results for.
            </Heading>
            {p.localQuestions.length > 0 && <Questions list={p.localQuestions} />}
            <Contests list={p.results} wonLabel="Nominated" />
            <div className="mt-5"><Nominees /></div>
          </section>
        )}

        {show.local && (
          <section className="mb-12">
            <Heading id="local-vote" title={`${v.date} ${v.name}`}>{t.format}</Heading>
            <Turnout t={t.turnout} sources={t.sources} />
            {t.questions.length > 0 && (
              <>
                <h3 className="font-display text-lg font-bold text-warmgray-800 mb-3">Budgets and other questions</h3>
                <Questions list={t.questions} />
              </>
            )}
            {t.officers.length > 0 && (
              <>
                <h3 className="font-display text-lg font-bold text-warmgray-800 mb-3">Local offices</h3>
                <Contests list={t.officers} />
              </>
            )}
            {t.turnout?.ballotsCast == null && <Sources sources={t.sources} />}
          </section>
        )}

        <GapsNote g={g} />
        <GuideFooter g={g} current="results" />
      </Body>
    </main>
  );
}
