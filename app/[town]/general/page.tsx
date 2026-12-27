import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import GeneralRaceCard, { BallotLabelChip, type GeneralRace } from "@/components/GeneralRaceCard";
import OfficeExplainer from "@/components/OfficeExplainer";
import WatchLinks from "@/components/WatchLinks";
import { Body, Card, Ext, GapsLink, GuideFooter, Hero, QuestionCard, Section, Sources } from "@/components/guide/Guide";
import ballotMeasures from "@/data/ballot-measures.json";
import generalRaces from "@/data/general-races.json";
import { getGuide, guidePages, guideParams } from "@/lib/guides";
import { MVP_URL, SOS_RESULTS, fmt, guideMetadata, longDate, notSouthBurlington } from "@/lib/guideText";

export const dynamicParams = false;
export const generateStaticParams = () => guideParams("general");

export function generateMetadata({ params }: { params: { town: string } }): Metadata {
  const g = getGuide(params.town);
  if (!g) return {};
  return guideMetadata(
    g,
    "general",
    `What was on ${g.name}'s November 3 ballot`,
    `Every race and question on the November 3, 2026 ballot in ${g.name}, Vermont, in plain English: statewide offices, the Legislature, Chittenden County, justices of the peace and Proposals 3 and 4.`
  );
}

const shared = generalRaces as unknown as Record<"statewide" | "federal" | "county", GeneralRace[]>;
type Measure = (typeof ballotMeasures.measures)[number];

const List = ({ title, items }: { title: string; items: string[] }) => (
  <div>
    <h4 className="font-semibold text-sm text-warmgray-800 mb-1.5">{title}</h4>
    <ul className="list-disc pl-5 space-y-1 text-sm text-warmgray-700">{items.map((x) => <li key={x}>{x}</li>)}</ul>
  </div>
);

function MeasureCard({ m }: { m: Measure }) {
  return (
    <Card>
      <p className="text-xs font-semibold text-warmgray-600">{m.number} &middot; {m.type}</p>
      <h3 className="font-display text-lg font-bold text-warmgray-800">{m.title}</h3>
      <p className="text-sm text-warmgray-700 leading-relaxed mt-2">{m.plainLanguageSummary}</p>
      <blockquote className="bg-warmgray-50 rounded-xl p-4 my-4 text-sm text-warmgray-700 italic">
        &ldquo;{m.proposedConstitutionalText}&rdquo;
        <footer className="not-italic text-xs text-warmgray-700 mt-2">Excerpt. The full text is in the state&apos;s publication notice, listed below.</footer>
      </blockquote>
      <div className="grid sm:grid-cols-2 gap-5">
        <List title={m.arguments.forLabel} items={m.arguments.for} />
        <List title={m.arguments.againstLabel} items={m.arguments.against} />
      </div>
      <p className="text-xs text-warmgray-600 mt-3">{m.argumentsDisclaimer}</p>
      <details className="mt-4 border-t border-warmgray-100 pt-3">
        <summary className="cursor-pointer text-sm font-medium text-sage-700 hover:text-sage-900">What it does, what it doesn&apos;t, and its history</summary>
        <div className="grid sm:grid-cols-2 gap-5 mt-3">
          <List title="What it does" items={m.whatItDoes} />
          <List title="What it does not do" items={m.whatItDoesNot} />
          <List title="History" items={m.legislativeHistory.map((h) => `${h.date}: ${h.action}`)} />
        </div>
        <p className="text-sm text-warmgray-700 leading-relaxed mt-4">{m.context}</p>
      </details>
      <div className="mt-4"><WatchLinks id={m.id} heading="Watch the forum" /></div>
      <Sources sources={m.sources.filter(notSouthBurlington)} />
    </Card>
  );
}

export default function TownGeneral({ params }: { params: { town: string } }) {
  const g = getGuide(params.town);
  if (!g) notFound();
  const { stateSenate, stateHouse, justicesOfThePeace: jp, localQuestions, sampleBallots, turnout } = g.general;
  const hasResults = guidePages(g).includes("results");
  const cards = (races: GeneralRace[], watch: boolean) => (
    <div className={races.length > 1 ? "grid lg:grid-cols-2 gap-5 items-start" : ""}>
      {races.map((r) => <GeneralRaceCard key={r.id} race={r} otherTown watch={watch} />)}
    </div>
  );
  const districtNote = (n: number, chamber: string) =>
    n === 1 ? `All of ${g.name} votes in one ${chamber} district.` : (
      <>{g.name} is split among {n} {chamber} districts, and you vote in just one. <Ext href={MVP_URL}>Look up yours on My Voter Page</Ext>.</>
    );

  return (
    <main className="min-h-screen bg-pattern">
      <Hero g={g} eyebrow="November 3, 2026" title={`What was on ${g.name}'s ballot`} sub="This election is over. Here is every race and question that was on the ballot, and who ran." />
      <Body>
        <div className="bg-sage-50 border border-sage-200 rounded-2xl p-5 mb-8 text-sm text-warmgray-700 leading-relaxed">
          <p>
            <strong className="text-sage-800">Looking for who won?</strong>{" "}
            {hasResults && <>See <Link href={`/${g.slug}/results`} className="underline text-sage-700 hover:text-sage-900">{g.name}&apos;s results</Link>, or the{" "}</>}
            {!hasResults && "See the "}
            <Ext href={SOS_RESULTS.url}>Secretary of State&apos;s statewide results</Ext>.
            {turnout?.ballotsCast != null && ` ${g.name} voters cast ${fmt(turnout.ballotsCast)} ballots.`}
          </p>
          <p className="mt-2">
            Statewide and county races are shown as they were before the vote. Candidates are in the order our sources list them, with the
            party label used on the ballot. A label like <BallotLabelChip label="Dem/Prog" /> means more than one party
            nominated the same person. Where we found no reliable background on a candidate, the card says there is no profile.
          </p>
          {sampleBallots.length > 0 && <Sources sources={sampleBallots} className="mt-2" />}
        </div>

        <Section title="Vermont State Senate" sub={districtNote(stateSenate.length, "Senate")}>{cards(stateSenate, false)}</Section>
        <Section title="Vermont House of Representatives" sub={districtNote(stateHouse.length, "House")}>{cards(stateHouse, false)}</Section>

        {g.forums.length > 0 && (
          <Section id="forums" title="Watch the local forums" sub="Recorded forums and presentations from the 2026 elections.">
            <Card>
              <ul className="space-y-2.5 text-sm">
                {g.forums.map((f) => (
                  <li key={f.url}>
                    <Ext href={f.url} className="font-medium underline text-sage-700 hover:text-sage-900">{f.title}</Ext>
                    <span className="block text-xs text-warmgray-600">{f.host} &middot; {f.date ? longDate(f.date) : "date not confirmed"}</span>
                  </li>
                ))}
              </ul>
            </Card>
          </Section>
        )}

        {jp.candidates.length > 0 && (
          <Section id="justices-of-the-peace" title="Justices of the Peace">
            <Card>
              <p className="text-sm text-warmgray-700 mb-3">
                {g.name} had <strong>{jp.candidates.length} candidates{jp.seats !== null && ` for ${jp.seats} seats`}</strong>. {generalRaces.justicesOfThePeace.termNote}{" "}
                <Ext href={generalRaces.justicesOfThePeace.termSource.url}>State guide to the job (PDF)</Ext>
              </p>
              <div className="mb-4"><OfficeExplainer office="Justice of the Peace" otherTown /></div>
              <ul className="grid sm:grid-cols-2 gap-2">
                {jp.candidates.map((c) => (
                  <li key={c.name} className="flex flex-wrap items-center gap-2 p-2.5 rounded-xl bg-cream-50 border border-warmgray-100">
                    <span className="font-medium text-warmgray-800 text-sm">{c.name}</span>
                    <BallotLabelChip label={c.ballotLabel} />
                  </li>
                ))}
              </ul>
              <Sources sources={jp.sources} />
            </Card>
          </Section>
        )}

        {localQuestions.length > 0 && (
          <Section title={`${g.name} questions`}>
            <div className="grid md:grid-cols-2 gap-5 items-start">{localQuestions.map((q) => <QuestionCard key={q.title} q={q} />)}</div>
          </Section>
        )}

        <Section title="Two constitutional amendments" sub="These were on every Vermont ballot.">
          <div className="space-y-5">{ballotMeasures.measures.map((m) => <MeasureCard key={m.id} m={m} />)}</div>
        </Section>
        <Section title="Statewide offices" sub="The same for every Vermont voter.">{cards(shared.statewide, true)}</Section>
        <Section title="Federal office">{cards(shared.federal, true)}</Section>
        <Section title="Chittenden County offices" sub="The same for every voter in the county.">{cards(shared.county, true)}</Section>

        <GapsLink g={g} />
        <GuideFooter g={g} current="general" />
      </Body>
    </main>
  );
}
