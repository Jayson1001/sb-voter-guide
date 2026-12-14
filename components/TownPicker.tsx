"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useId, useMemo, useState } from "react";
import townIndex from "@/data/towns/index.json";

// Type-ahead town search over the static index (~250 rows, a few KB).
// Matches town names, common spellings ("St." for "Saint") and county.
// Results are plain links, so it works with keyboard, screen readers and
// even without JS (the full county list sits below it on /towns).

type Row = (typeof townIndex)[number];

const norm = (s: string) =>
  s
    .toLowerCase()
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/\bst\.?\s/g, "saint ")
    .replace(/[^a-z0-9 ]/g, "")
    .trim();

const rows = townIndex.map((t) => ({ t, keys: [t.name, ...t.aliases].map(norm), county: norm(t.county) }));

function search(q: string): Row[] {
  const n = norm(q);
  if (!n) return [];
  const starts: Row[] = [];
  const contains: Row[] = [];
  const county: Row[] = [];
  for (const { t, keys, county: c } of rows) {
    if (keys.some((k) => k.startsWith(n) || k.split(" ").some((w) => w.startsWith(n)))) starts.push(t);
    else if (keys.some((k) => k.includes(n))) contains.push(t);
    else if (c.startsWith(n)) county.push(t);
  }
  return [...starts, ...contains, ...county].slice(0, 12);
}

export default function TownPicker({ autoFocus = false }: { autoFocus?: boolean }) {
  const [q, setQ] = useState("");
  const results = useMemo(() => search(q), [q]);
  const router = useRouter();
  const id = useId();

  return (
    <form
      role="search"
      onSubmit={(e) => {
        e.preventDefault();
        if (results[0]) router.push(`/towns/${results[0].slug}`);
      }}
    >
      <label htmlFor={`${id}-q`} className="block font-comic text-2xl tracking-wide mb-1.5">
        Find your town or city
      </label>
      <div className="flex gap-2">
        <input
          id={`${id}-q`}
          type="search"
          value={q}
          onChange={(e) => setQ(e.target.value)}
          placeholder="e.g. Montpelier, St. Johnsbury…"
          autoComplete="off"
          autoFocus={autoFocus}
          aria-describedby={`${id}-status`}
          className="flex-1 min-w-0 h-12 px-3 text-lg bg-white border-[3px] border-comic-ink placeholder:text-comic-muted/80 focus:outline-none focus-visible:ring-4 focus-visible:ring-comic-blue/40"
        />
        <button
          type="submit"
          className="h-12 px-4 bg-comic-red text-white font-comic text-xl tracking-wider border-[3px] border-comic-ink shadow-comic active:translate-x-0.5 active:translate-y-0.5 active:shadow-none focus:outline-none focus-visible:ring-4 focus-visible:ring-comic-blue/40"
        >
          Go!
        </button>
      </div>

      <p id={`${id}-status`} className="sr-only" aria-live="polite">
        {q ? `${results.length || "No"} matching town${results.length === 1 ? "" : "s"}` : ""}
      </p>

      {q && (
        <ul className="mt-2 bg-white border-[3px] border-comic-ink divide-y-2 divide-comic-paper-dark">
          {results.length === 0 && (
            <li className="px-3 py-3 text-comic-muted">
              No Vermont town matches “{q}”. Unorganized towns and gores aren&apos;t listed yet.
            </li>
          )}
          {results.map((t) => (
            <li key={t.slug}>
              <Link
                href={`/towns/${t.slug}`}
                className="flex items-baseline justify-between gap-3 px-3 py-2.5 min-h-[44px] hover:bg-comic-yellow focus:bg-comic-yellow focus:outline-none"
              >
                <span className="font-semibold">
                  {t.name}
                  {t.aliases.length > 0 && <span className="font-normal text-comic-muted"> ({t.aliases[0]})</span>}
                </span>
                <span className="text-sm text-comic-muted shrink-0">{t.county} County</span>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </form>
  );
}
