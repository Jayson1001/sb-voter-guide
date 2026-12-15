import { Barlow, Barlow_Condensed, JetBrains_Mono } from "next/font/google";

// The statewide (vtvoterguide) section, in design E. It loads its own fonts
// and paper background; the rest of the site keeps the SB look until the
// site-wide restyle.

const cond = Barlow_Condensed({ subsets: ["latin"], weight: ["500", "700", "800"], variable: "--font-cond", display: "swap" });
const barlow = Barlow({ subsets: ["latin"], weight: ["400", "500", "600", "700"], variable: "--font-barlow", display: "swap" });
const mono = JetBrains_Mono({ subsets: ["latin"], weight: ["400", "600"], variable: "--font-mono", display: "swap" });

export default function TownsLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className={`${cond.variable} ${barlow.variable} ${mono.variable} font-barlow bg-vt-paper text-vt-ink min-h-screen`}>
      {children}
    </div>
  );
}
