// Building blocks for the vtvoterguide "comic book newspaper" look.
// Thick ink outlines, hard offset shadows, halftone dots, Bangers display
// type over a readable newspaper serif. Kept deliberately small: if a page
// needs something new, add it here so the look stays one system.

import type { ReactNode } from "react";

/** An outlined, shadowed comic panel. Optional title renders as a black band. */
export function Panel({
  title,
  tone = "white",
  children,
  className = "",
  as: Tag = "section",
  id,
}: {
  title?: ReactNode;
  tone?: "white" | "paper" | "yellow";
  children: ReactNode;
  className?: string;
  as?: "section" | "div" | "article" | "aside";
  id?: string;
}) {
  const bg = tone === "yellow" ? "bg-comic-yellow" : tone === "paper" ? "bg-comic-paper" : "bg-white";
  const headingId = id ? `${id}-title` : undefined;
  return (
    <Tag
      id={id}
      aria-labelledby={title ? headingId : undefined}
      className={`border-[3px] border-comic-ink shadow-comic ${bg} ${className}`}
    >
      {title && (
        <h2
          id={headingId}
          className="bg-comic-ink text-comic-yellow font-comic text-2xl tracking-wide px-4 pt-1.5 pb-1 leading-none"
        >
          {title}
        </h2>
      )}
      <div className="p-4 sm:p-5">{children}</div>
    </Tag>
  );
}

/** Small label above a headline, newspaper-style. */
export function Kicker({ children, className = "" }: { children: ReactNode; className?: string }) {
  return (
    <p
      className={`inline-block bg-comic-red text-white font-comic text-lg tracking-wider px-2.5 pt-0.5 leading-snug ${className}`}
    >
      {children}
    </p>
  );
}

/** The yellow narration box from the corner of a comic panel. For callouts. */
export function Caption({ children, className = "" }: { children: ReactNode; className?: string }) {
  return (
    <div
      className={`bg-comic-yellow border-2 border-comic-ink px-3 py-2 text-comic-ink text-[0.95rem] leading-snug ${className}`}
    >
      {children}
    </div>
  );
}

/** Comic starburst with a short label (two lines max). Decorative frame, real text. */
export function Burst({ top, bottom, className = "" }: { top: string; bottom: string; className?: string }) {
  // 16-point star
  const pts = Array.from({ length: 32 }, (_, i) => {
    const r = i % 2 === 0 ? 50 : 39;
    const a = (Math.PI * 2 * i) / 32 - Math.PI / 2;
    return `${(55 + r * Math.cos(a)).toFixed(1)},${(55 + r * Math.sin(a)).toFixed(1)}`;
  }).join(" ");
  return (
    <div className={`relative w-32 h-32 sm:w-36 sm:h-36 shrink-0 ${className}`}>
      <svg viewBox="0 0 110 110" className="absolute inset-0 w-full h-full" aria-hidden="true">
        <polygon points={pts} fill="#FFD43B" stroke="#151515" strokeWidth="3" strokeLinejoin="round" />
      </svg>
      <p className="relative h-full flex flex-col items-center justify-center text-center font-comic text-comic-ink leading-none -rotate-6">
        <span className="text-base sm:text-lg">{top}</span>
        <span className="text-3xl sm:text-4xl">{bottom}</span>
      </p>
    </div>
  );
}

/** "Source:" line under a fact. Links open the official page. */
export function SourceNote({
  sources,
  className = "",
}: {
  sources: { title: string; url: string; retrievedAt?: string; listUpdated?: string | null }[];
  className?: string;
}) {
  if (!sources.length) return null;
  return (
    <p className={`text-xs text-comic-muted mt-3 leading-relaxed ${className}`}>
      Source{sources.length > 1 ? "s" : ""}:{" "}
      {sources.map((s, i) => (
        <span key={s.url}>
          {i > 0 && "; "}
          <a href={s.url} target="_blank" rel="noopener noreferrer" className="underline hover:text-comic-ink">
            {s.title}
          </a>
          {s.listUpdated ? ` (list updated ${s.listUpdated})` : ""}
        </span>
      ))}
      .
    </p>
  );
}
