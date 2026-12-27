import Link from "next/link";
import type { ReactNode } from "react";
import type { ContestResult, GuideSource, LocalQuestion, TownGuide } from "@/lib/guides";
import { guidePages } from "@/lib/guides";
import { fmt, isPartial, longDate, placeWord } from "@/lib/guideText";

// Building blocks for the /[town] guides: the South Burlington guide's look
// (sage and cream, soft white cards), driven by data/guides/<slug>.json.

export const ArrowRightIcon = () => (
  <svg className="w-4 h-4 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
  </svg>
);

export const CheckIcon = () => (
  <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" />
  </svg>
);

export function Ext({ href, children, className = "underline text-sage-700 hover:text-sage-900" }: { href: string; children: ReactNode; className?: string }) {
  return (
    <a href={href} target="_blank" rel="noopener noreferrer" className={className}>
      {children}
    </a>
  );
}

export function Sources({ sources, className = "mt-3" }: { sources: GuideSource[]; className?: string }) {
  if (!sources.length) return null;
  const links = sources.map((s, i) => (
    <span key={s.url + i}>
      {i > 0 && " · "}
      <Ext href={s.url}>{s.title}</Ext>
    </span>
  ));
  const cls = `text-xs text-warmgray-600 break-words ${className}`;
  // A long list folds up so it doesn't bury the facts it supports.
  if (sources.length > 5)
    return (
      <details className={cls}>
        <summary className="cursor-pointer font-medium text-sage-700 hover:text-sage-900">{sources.length} sources</summary>
        <p className="mt-1">{links}</p>
      </details>
    );
  return (
    <p className={cls}>
      {sources.length > 1 ? "Sources" : "Source"}: {links}
    </p>
  );
}

export function Hero({
  g,
  title,
  sub,
  eyebrow,
  children,
}: {
  g: TownGuide;
  title: ReactNode;
  sub: ReactNode;
  eyebrow?: string;
  children?: ReactNode;
}) {
  return (
    <header className="relative overflow-hidden bg-gradient-to-br from-sage-600 to-sage-800">
      <div className="absolute inset-0 opacity-10" aria-hidden="true">
        <div className="absolute top-10 left-10 w-32 h-32 rounded-full bg-white/20 blur-2xl" />
        <div className="absolute bottom-10 right-20 w-48 h-48 rounded-full bg-terracotta-300/30 blur-3xl" />
      </div>
      <div className="relative max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 pt-10 sm:pt-14 pb-14 sm:pb-20">
        <Link href={`/${g.slug}`} className="inline-flex items-center text-sm text-cream-100 underline hover:text-white mb-4">
          {g.name} Voter Guide
        </Link>
        {eyebrow && <p className="text-cream-100 text-sm font-semibold mb-1">{eyebrow}</p>}
        <h1 className="font-display text-3xl sm:text-4xl font-bold text-white mb-2 text-balance">{title}</h1>
        <p className="text-cream-100 text-base sm:text-lg max-w-2xl leading-relaxed">{sub}</p>
        {children}
      </div>
      <Wave />
    </header>
  );
}

export const Wave = () => (
  <div className="absolute -bottom-px left-0 right-0" aria-hidden="true">
    <svg viewBox="0 0 1440 60" fill="none" xmlns="http://www.w3.org/2000/svg" className="w-full block">
      <path d="M0 60V30C240 50 480 10 720 30C960 50 1200 10 1440 30V60H0Z" fill="#FDF9F3" />
    </svg>
  </div>
);

export const Body = ({ children }: { children: ReactNode }) => (
  <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12">{children}</div>
);

export const Card = ({ children, className = "" }: { children: ReactNode; className?: string }) => (
  <div className={`bg-white rounded-2xl shadow-soft p-5 sm:p-6 min-w-0 ${className}`}>{children}</div>
);

export function Section({ id, title, sub, children }: { id?: string; title: string; sub?: ReactNode; children: ReactNode }) {
  return (
    <section id={id} className="mb-10 scroll-mt-20">
      <h2 className="font-display text-xl font-bold text-warmgray-800">{title}</h2>
      {sub && <p className="text-warmgray-600 text-sm mt-1 max-w-3xl">{sub}</p>}
      <div className="mt-4">{children}</div>
    </section>
  );
}

const chip = "inline-flex items-center gap-1 text-xs font-semibold px-2 py-0.5 rounded-full whitespace-nowrap";

export const StatusChip = ({ status }: { status: ContestResult["status"] }) =>
  status === "official" ? (
    <span className={`${chip} bg-sage-50 text-sage-700`}>Official</span>
  ) : (
    <span className={`${chip} bg-terracotta-100 text-terracotta-800`}>Unofficial</span>
  );

export const buttonClass =
  "inline-flex items-center gap-2 text-sm font-medium text-sage-700 bg-sage-50 hover:bg-sage-100 border border-sage-200 px-4 py-2 rounded-lg transition-colors";

/** One contest as a table. `wonLabel` is what winning meant: elected, nominated. */
export function ContestCard({ c, wonLabel = "Elected" }: { c: ContestResult; wonLabel?: string }) {
  const partial = isPartial(c);
  const isWriteIn = (n: string) => /^(all )?(other )?write-?ins?$/i.test(n);
  const rows = [...c.rows].sort(
    (a, b) => Number(isWriteIn(a.name)) - Number(isWriteIn(b.name)) || (b.votes ?? -1) - (a.votes ?? -1)
  );
  const anyVotes = rows.some((r) => r.votes !== null);
  return (
    <Card className={rows.length > 12 ? "md:col-span-2" : ""}>
      <h3 className="font-display text-base font-bold text-warmgray-800">{c.contest}</h3>
      <p className="mt-1 mb-3 flex flex-wrap items-center gap-2 text-sm text-warmgray-600">
        {c.scope} <StatusChip status={c.status} />
      </p>
      <table className="w-full max-w-xl text-sm">
        <caption className="sr-only">
          {c.contest}, {c.scope}
        </caption>
        <thead>
          <tr className="text-xs text-warmgray-600">
            <th scope="col" className="text-left font-semibold py-1.5">{/^proposal/i.test(c.contest) ? "Choice" : "Candidate"}</th>
            {anyVotes && <th scope="col" className="text-right font-semibold py-1.5 pl-3">Votes</th>}
          </tr>
        </thead>
        <tbody>
          {rows.map((r) => (
            <tr key={r.name} className={`border-t border-warmgray-100 ${r.won ? "bg-sage-50" : ""}`}>
              <th scope="row" className={`text-left py-2 px-1 text-warmgray-800 ${r.won ? "font-semibold" : "font-normal"}`}>
                {r.name}
                {r.won && (
                  <span className={`${chip} ml-2 bg-sage-100 text-sage-800 align-middle`}>
                    <CheckIcon /> {partial ? "Won overall" : wonLabel}
                  </span>
                )}
              </th>
              {anyVotes && (
                <td className="text-right tabular-nums py-2 pl-3 pr-1 text-warmgray-700">
                  {r.votes === null ? "Not found" : fmt(r.votes)}
                </td>
              )}
            </tr>
          ))}
        </tbody>
      </table>
      {!anyVotes && (
        <p className="text-xs text-warmgray-700 mt-2">
          {rows.every((r) => r.won === null)
            ? "We could not confirm the result or find a vote count."
            : "We could not find a vote count."}
        </p>
      )}
      <Sources sources={c.sources} />
    </Card>
  );
}

const bodyLabel = { municipal: "Local question", school: "School question", other: "Ballot question" };

/** The summary always shows: for some questions "passed" alone would mislead. */
export function QuestionCard({ q }: { q: LocalQuestion }) {
  return (
    <Card>
      <p className="flex flex-wrap items-center gap-2 text-xs text-warmgray-600">
        {bodyLabel[q.body]}
        {q.outcome === "passed" && <span className={`${chip} bg-sage-100 text-sage-800`}>Passed</span>}
        {q.outcome === "failed" && <span className={`${chip} bg-terracotta-100 text-terracotta-800`}>Failed</span>}
        {q.outcome === null && <span className={`${chip} bg-warmgray-100 text-warmgray-800`}>Result not confirmed</span>}
      </p>
      <h3 className="font-display text-base font-bold text-warmgray-800 mt-1">{q.title}</h3>
      <p className="text-sm text-warmgray-700 leading-relaxed mt-1">{q.summary}</p>
      <p className="text-sm font-semibold text-warmgray-800 mt-2 tabular-nums">
        {q.yes !== null && q.no !== null
          ? `${fmt(q.yes)} yes, ${fmt(q.no)} no`
          : <span className="font-normal text-warmgray-600">We could not find a vote count.</span>}
      </p>
      <Sources sources={q.sources} />
    </Card>
  );
}

export function GapsNote({ g }: { g: TownGuide }) {
  if (!g.gaps.length) return null;
  return (
    <section id="gaps" className="bg-cream-50 border border-warmgray-200 rounded-2xl p-5 sm:p-6 mb-8 scroll-mt-20">
      <h2 className="font-display text-lg font-bold text-warmgray-800">What we couldn&apos;t confirm</h2>
      <ul className="mt-3 space-y-2 text-sm text-warmgray-700 leading-relaxed list-disc pl-5">
        {g.gaps.map((x) => (
          <li key={x}>{x}</li>
        ))}
      </ul>
    </section>
  );
}

/** For pages where the full list would be mostly off topic. */
export const GapsLink = ({ g }: { g: TownGuide }) =>
  g.gaps.length ? (
    <p className="bg-cream-50 border border-warmgray-200 rounded-2xl p-5 mb-8 text-sm text-warmgray-700">
      Some {g.name} details couldn&apos;t be confirmed.{" "}
      <Link href={`/${g.slug}/sources#gaps`} className="underline text-sage-700 hover:text-sage-900">See what we couldn&apos;t confirm</Link>.
    </p>
  ) : null;

export const pageLabel = {
  general: "What was on the ballot",
  "how-to-vote": "How to vote",
  results: "Results",
  budget: "Budgets",
  sources: "Sources",
} as const;

export function GuideFooter({ g, current }: { g: TownGuide; current?: keyof typeof pageLabel }) {
  return (
    <footer className="bg-white rounded-2xl shadow-soft p-6 sm:p-8 text-center">
      <h2 className="font-display font-bold text-warmgray-800 mb-2">About this guide</h2>
      <p className="text-warmgray-600 text-sm leading-relaxed max-w-2xl mx-auto">
        An independent, nonpartisan guide for {g.name} voters, compiled from official records, candidate materials and
        news coverage. Not affiliated with the {placeWord(g)} or any candidate. Last updated {longDate(g.lastUpdated)}.
      </p>
      <nav aria-label={`${g.name} guide pages`} className="mt-4 pt-4 border-t border-warmgray-100">
        <ul className="flex flex-wrap justify-center gap-x-5 gap-y-2 text-sm font-medium">
          {current && (
            <li><Link href={`/${g.slug}`} className="text-sage-700 hover:text-sage-900 underline">{g.name} home</Link></li>
          )}
          {guidePages(g).filter((p) => p !== current).map((p) => (
            <li key={p}>
              <Link href={`/${g.slug}/${p}`} className="text-sage-700 hover:text-sage-900 underline">{pageLabel[p]}</Link>
            </li>
          ))}
          <li><Link href={`/towns/${g.slug}`} className="text-sage-700 hover:text-sage-900 underline">Clerk and districts</Link></li>
        </ul>
      </nav>
    </footer>
  );
}
