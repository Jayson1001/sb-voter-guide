import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowRightIcon, Body, Card, GapsLink, GuideFooter, Hero, QuestionCard, Section, Sources, buttonClass } from "@/components/guide/Guide";
import { getGuide, guidePages, guideParams, type TownGuide } from "@/lib/guides";
import { guideMetadata, money, placeWord } from "@/lib/guideText";

export const dynamicParams = false;
export const generateStaticParams = () => guideParams("budget");

export function generateMetadata({ params }: { params: { town: string } }): Metadata {
  const g = getGuide(params.town);
  if (!g) return {};
  return guideMetadata(
    g,
    "budget",
    `${g.name} budgets`,
    `${g.name}, Vermont's ${placeWord(g)} and school budgets: how much, what they mean for property taxes, how voters decided, and what's proposed next.`
  );
}

const MONEY = /budget|bond|tax|fund|loan|capital plan/i;

function BudgetCard({ b }: { b: TownGuide["budgets"][number] }) {
  return (
    <Card>
      <h3 className="font-display text-lg font-bold text-warmgray-800">{b.name}</h3>
      <p className="text-sm text-warmgray-600">{b.fiscalYear}</p>
      <p className="font-display text-3xl font-bold text-sage-700 my-2 tabular-nums">{b.total === null ? "Total not confirmed" : money(b.total)}</p>
      <p className="text-sm text-warmgray-700 leading-relaxed">{b.summary}</p>
      <Sources sources={b.sources} />
    </Card>
  );
}

export default function TownBudget({ params }: { params: { town: string } }) {
  const g = getGuide(params.town);
  if (!g) notFound();
  // Current budgets first, then proposals for the year after.
  const budgets = [...g.budgets].sort((a, b) => Number(/proposed/i.test(a.name)) - Number(/proposed/i.test(b.name)));
  const votes = [...g.general.localQuestions, ...g.primary.localQuestions, ...g.townMeeting2026.questions].filter((q) => MONEY.test(q.title));
  const next = g.townMeeting2027.knownQuestions.filter((q) => MONEY.test(q.title));

  return (
    <main className="min-h-screen bg-pattern">
      <Hero g={g} title={`${g.name} budgets`} sub={`What the ${placeWord(g)} and schools spend, and what voters decided. Property tax estimates are as our sources stated them.`} />
      <Body>
        <Section title={`${placeWord(g) === "city" ? "City" : "Town"} and school budgets`}>
          <div className="grid md:grid-cols-2 gap-5 items-start">{budgets.map((b) => <BudgetCard key={b.name + b.fiscalYear} b={b} />)}</div>
        </Section>
        {next.length > 0 && (
          <Section title="Expected on the March 2, 2027 ballot" sub="Proposals can change before the ballot is final.">
            <Card>
              <ul className="space-y-3 text-sm text-warmgray-700 leading-relaxed">
                {next.map((q) => <li key={q.title}><strong className="font-semibold text-warmgray-800">{q.title}.</strong> {q.summary}</li>)}
              </ul>
              <Sources sources={g.townMeeting2027.sources} />
            </Card>
          </Section>
        )}
        {votes.length > 0 && (
          <Section title="Money questions on 2026 ballots">
            <div className="grid md:grid-cols-2 gap-5 items-start">{votes.map((q) => <QuestionCard key={q.title} q={q} />)}</div>
            {guidePages(g).includes("results") && (
              <Link href={`/${g.slug}/results`} className={`${buttonClass} mt-5`}>All 2026 results <ArrowRightIcon /></Link>
            )}
          </Section>
        )}
        <GapsLink g={g} />
        <GuideFooter g={g} current="budget" />
      </Body>
    </main>
  );
}
