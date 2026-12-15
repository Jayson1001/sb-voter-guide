// Building blocks for the vtvoterguide look (design E: Green Mountain Almanac
// layout and colors with Bulletin type). Forest/gold/paper palette, Barlow
// Condensed caps for display, Barlow for reading, JetBrains Mono for labels
// and "Found in" lines. Add new pieces here so the look stays one system.

import type { ReactNode } from "react";
import type { Source } from "@/lib/towns";

/** Faint topographic contour lines for forest-green headers. Decorative. */
export function Contours({ className = "" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 1280 420"
      preserveAspectRatio="xMidYMid slice"
      aria-hidden="true"
      className={`absolute inset-0 w-full h-full opacity-[0.18] pointer-events-none ${className}`}
    >
      <g fill="none" stroke="#E8D9A8" strokeWidth="1.2">
        <path d="M-20 330 C 180 250, 320 300, 470 230 S 760 120, 930 170 S 1180 240, 1300 150" />
        <path d="M-20 360 C 190 285, 330 330, 480 265 S 760 160, 940 205 S 1180 275, 1300 190" />
        <path d="M-20 390 C 200 320, 340 360, 490 300 S 770 200, 950 240 S 1190 310, 1300 230" />
        <path d="M-20 420 C 210 355, 350 390, 500 335 S 780 240, 960 275 S 1200 345, 1300 270" />
        <path d="M620 150 C 680 110, 760 100, 820 125 S 900 185, 850 205 S 700 210, 650 190 S 590 170, 620 150 Z" />
        <path d="M660 155 C 700 130, 760 125, 800 140 S 850 175, 820 188 S 715 192, 680 180 S 640 168, 660 155 Z" />
        <path d="M1040 60 C 1100 30, 1180 40, 1210 80 S 1180 140, 1120 140 S 1020 110, 1040 60 Z" />
        <path d="M1075 72 C 1110 55, 1160 60, 1178 85 S 1160 122, 1124 121 S 1062 100, 1075 72 Z" />
      </g>
    </svg>
  );
}

/** Small monospace caps label ("CHITTENDEN COUNTY · CITY", "PHONE"). */
export function Label({ children, className = "", as: Tag = "p" }: { children: ReactNode; className?: string; as?: "p" | "span" | "dt" | "h3" }) {
  return <Tag className={`font-mono text-[13px] uppercase tracking-[0.04em] ${className}`}>{children}</Tag>;
}

/** Numbered section heading: "01  WHAT HAPPENS ON MARCH 2 ———" */
export function SectionHeading({ n, id, children }: { n: string; id: string; children: ReactNode }) {
  return (
    <div className="flex items-center gap-3 sm:gap-3.5 mb-4">
      <span aria-hidden="true" className="font-cond font-extrabold text-[28px] sm:text-[34px] leading-none text-vt-brown">
        {n}
      </span>
      <h2 id={id} className="font-cond font-bold uppercase text-[26px] sm:text-4xl leading-[0.95] text-balance">
        {children}
      </h2>
      <span aria-hidden="true" className="hidden sm:block flex-1 border-t border-vt-rule" />
    </div>
  );
}

/** Gold-ruled note on a light panel, for things the reader should act on. */
export function Note({ children, className = "" }: { children: ReactNode; className?: string }) {
  return (
    <div className={`border-l-4 border-vt-gold bg-vt-panel px-4 py-3 text-base leading-relaxed ${className}`}>
      {children}
    </div>
  );
}

/** "Found in: A, B" — where a fact came from. */
export function FoundIn({ sources, className = "" }: { sources: Source[]; className?: string }) {
  if (!sources.length) return null;
  return (
    <p className={`font-mono text-xs text-vt-muted mt-3 leading-relaxed ${className}`}>
      Found in:{" "}
      {sources.map((s, i) => (
        <span key={s.url}>
          {i > 0 && ", "}
          <a href={s.url} target="_blank" rel="noopener noreferrer" title={s.title} className="underline hover:text-vt-ink">
            {s.short ?? s.title}
          </a>
        </span>
      ))}
    </p>
  );
}

/** A plain statement of where an official source was wrong and what we used instead. */
export function Correction({ text, sources }: { text: string; sources: Source[] }) {
  return (
    <div className="mt-5 border border-vt-rule bg-white px-4 py-3">
      <Label className="text-vt-brown font-semibold">A note on this information</Label>
      <p className="mt-1.5 text-[0.97rem] leading-relaxed">{text}</p>
      <FoundIn sources={sources} className="mt-2" />
    </div>
  );
}
