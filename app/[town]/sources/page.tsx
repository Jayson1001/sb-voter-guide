import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Body, Card, Ext, GapsNote, GuideFooter, Hero, Section } from "@/components/guide/Guide";
import ballotMeasures from "@/data/ballot-measures.json";
import generalRaces from "@/data/general-races.json";
import primaryResults from "@/data/primary-results.json";
import { MY_VOTER_PAGE, SOS_TOWN_MEETING, TOWN_MEETING_DAY } from "@/lib/elections";
import { getGuide, guideParams, type GuideSource } from "@/lib/guides";
import { SOS_MAIL, SOS_REGISTRATION, SOS_RESULTS, clerkTitle, guideMetadata, localVote2026, notSouthBurlington, uniqueSources } from "@/lib/guideText";
import { getTown } from "@/lib/towns";

export const dynamicParams = false;
export const generateStaticParams = () => guideParams("sources");

export function generateMetadata({ params }: { params: { town: string } }): Metadata {
  const g = getGuide(params.town);
  if (!g) return {};
  return guideMetadata(
    g,
    "sources",
    `Sources for the ${g.name} guide`,
    `Every source behind the ${g.name}, Vermont voter guide, grouped by topic, and what we couldn't confirm.`
  );
}

const statewide = uniqueSources(
  [MY_VOTER_PAGE, SOS_REGISTRATION, SOS_MAIL, SOS_RESULTS, SOS_TOWN_MEETING, ...TOWN_MEETING_DAY.sources],
  [generalRaces.candidateSource, generalRaces.justicesOfThePeace.termSource],
  ballotMeasures.measures.flatMap((m) => m.sources),
  Object.values(primaryResults.races).flatMap((r) => (r as { scopeLabel: string; sources: GuideSource[] }).sources)
).filter(notSouthBurlington);

export default function TownSources({ params }: { params: { town: string } }) {
  const g = getGuide(params.town);
  if (!g) notFound();
  const n = g.general;
  const t = g.townMeeting2026;
  const v = localVote2026(g);
  const from = (list: { sources: GuideSource[] }[]) => list.flatMap((x) => x.sources);

  const groups = [
    { title: `How ${g.name} is run`, sources: uniqueSources(g.overview.sources, g.governingBody.sources) },
    { title: "Voting", sources: uniqueSources(g.voting.sources, getTown(g.slug)?.clerk.sources ?? []) },
    {
      title: "November 3, 2026 general election",
      sources: uniqueSources(
        n.turnout?.sources ?? [],
        from(n.results),
        from(n.localQuestions),
        [...n.stateSenate, ...n.stateHouse].flatMap((r) => r.noteSources ?? []),
        n.justicesOfThePeace.sources,
        n.sampleBallots
      ),
    },
    { title: "August 11, 2026 primary", sources: uniqueSources(from(g.primary.results), from(g.primary.localQuestions)) },
    { title: `${v.date} ${v.name}`, sources: uniqueSources(t.sources, from(t.officers), from(t.questions)) },
    { title: "Budgets", sources: uniqueSources(from(g.budgets)) },
    { title: "March 2, 2027", sources: uniqueSources(g.townMeeting2027.sources) },
    { title: "Recorded forums", sources: uniqueSources(g.forums.map((f) => ({ title: `${f.title} (${f.host})`, url: f.url }))) },
    { title: "Statewide and county", sources: statewide },
  ].filter((x) => x.sources.length > 0);

  return (
    <main className="min-h-screen bg-pattern">
      <Hero g={g} title="Sources" sub={`Where the facts in the ${g.name} guide come from, grouped by topic. Each page also lists sources next to the facts.`} />
      <Body>
        <GapsNote g={g} />
        {groups.map((x) => (
          <Section key={x.title} title={x.title}>
            <Card>
              <ul className="space-y-2 text-sm break-words">
                {x.sources.map((s) => <li key={s.url}><Ext href={s.url}>{s.title}</Ext></li>)}
              </ul>
            </Card>
          </Section>
        ))}
        <Section title="Corrections and official answers">
          <Card>
            <p className="text-sm text-warmgray-700 leading-relaxed">
              This guide is not an official source. For anything that affects your vote, check with the {g.name} {clerkTitle(g)}
              {g.links.elections && <> or the <Ext href={g.links.elections}>official elections page</Ext></>}.
            </p>
          </Card>
        </Section>
        <GuideFooter g={g} current="sources" />
      </Body>
    </main>
  );
}
