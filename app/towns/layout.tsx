import localFont from "next/font/local";

// The statewide (vtvoterguide) section, in design E. It loads its own fonts
// and paper background; the rest of the site keeps the SB look until the
// site-wide restyle.

const cond = localFont({
  src: [
    { path: "../fonts/barlow-condensed-500.woff2", weight: "500" },
    { path: "../fonts/barlow-condensed-700.woff2", weight: "700" },
    { path: "../fonts/barlow-condensed-800.woff2", weight: "800" },
  ],
  variable: "--font-cond",
  display: "swap",
});
const barlow = localFont({
  src: [
    { path: "../fonts/barlow-400.woff2", weight: "400" },
    { path: "../fonts/barlow-500.woff2", weight: "500" },
    { path: "../fonts/barlow-600.woff2", weight: "600" },
    { path: "../fonts/barlow-700.woff2", weight: "700" },
  ],
  variable: "--font-barlow",
  display: "swap",
});
const mono = localFont({
  src: "../fonts/jetbrains-mono.woff2",
  weight: "400 600",
  variable: "--font-mono",
  display: "swap",
});

export default function TownsLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className={`${cond.variable} ${barlow.variable} ${mono.variable} font-barlow bg-vt-paper text-vt-ink min-h-screen`}>
      {children}
    </div>
  );
}
