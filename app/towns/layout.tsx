import { Bangers, Source_Serif_4 } from "next/font/google";

// The statewide (vtvoterguide) section. It carries the new comic-newspaper
// fonts and newsprint background; the rest of the site keeps the SB look
// until the site-wide restyle.

const bangers = Bangers({ subsets: ["latin"], weight: "400", variable: "--font-comic", display: "swap" });
const sourceSerif = Source_Serif_4({ subsets: ["latin"], variable: "--font-news", display: "swap" });

export default function TownsLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className={`${bangers.variable} ${sourceSerif.variable} font-news bg-comic-paper halftone text-comic-ink min-h-screen`}>
      {children}
    </div>
  );
}
