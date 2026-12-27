import Link from "next/link";
import type { Metadata } from "next";
import type { ReactNode } from "react";
import votingInfo from "@/data/voting-info.json";

export const metadata: Metadata = {
  title: "How to Vote | South Burlington Voter Guide 2026",
  description:
    "Everything you need to know about voting in South Burlington, VT — same-day registration, ID requirements, mail ballots, polling locations, and more.",
};

const ArrowLeftIcon = () => (
  <svg
    className="w-5 h-5"
    fill="none"
    stroke="currentColor"
    viewBox="0 0 24 24"
  >
    <path
      strokeLinecap="round"
      strokeLinejoin="round"
      strokeWidth={2}
      d="M15 19l-7-7 7-7"
    />
  </svg>
);

const ExternalLinkIcon = () => (
  <svg
    className="w-4 h-4 inline-block ml-1 opacity-50"
    fill="none"
    stroke="currentColor"
    viewBox="0 0 24 24"
  >
    <path
      strokeLinecap="round"
      strokeLinejoin="round"
      strokeWidth={2}
      d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14"
    />
  </svg>
);

const CITY_ELECTIONS_URL = "https://www.southburlingtonvt.gov/211/Elections-Voting";
const SOS_REGISTRATION_URL = "https://sos.vermont.gov/elections/voters/registration/";
const SOS_MAIL_URL = "https://sos.vermont.gov/elections/voters/early-absentee-voting/";

const Src = ({ href, children }: { href: string; children: ReactNode }) => (
  <a href={href} target="_blank" rel="noopener noreferrer" className="text-sage-600 hover:text-sage-800 underline">
    {children}
  </a>
);

const faqs: { question: string; answer: ReactNode }[] = [
  {
    question: "Do I need to register before Election Day?",
    answer: (
      <>
        No. Vermont has same-day voter registration: you can register on any day up to and including Election Day,
        even at your polling place (<Src href={SOS_REGISTRATION_URL}>Vermont Secretary of State</Src>). You can also
        register or update your registration at mvp.vermont.gov.
      </>
    ),
  },
  {
    question: "What do I need to bring to register at the polls?",
    answer:
      "To register at the polls on Election Day, you need to provide your name, date of birth, and a Vermont residence address. You will sign an oath affirming your identity and eligibility. You do not need a photo ID to register.",
  },
  {
    question: "Do I need a photo ID to vote in Vermont?",
    answer:
      "No. Vermont does not require a photo ID to vote. When you check in at the polls, a poll worker will ask for your name and verify it against the checklist. If you are not on the checklist, you can register on the spot (see above).",
  },
  {
    question: "Will I get a ballot in the mail?",
    answer: (
      <>
        For general elections, yes: Vermont mails a ballot to every active registered voter. For other elections,
        including Town Meeting Day, ask the City Clerk how to get one (
        <Src href={SOS_MAIL_URL}>Vermont Secretary of State</Src>).
      </>
    ),
  },
  {
    question: "How do I vote by mail?",
    answer: (
      <>
        Mark your ballot, follow the instructions that come with it, and return it in the 24/7 drop box at City Hall
        (180 Market Street) or at your polling place. You can also mail it back, but leave plenty of time: it must
        arrive by 7:00 PM on Election Day (<Src href={SOS_MAIL_URL}>Vermont Secretary of State</Src>;{" "}
        <Src href={CITY_ELECTIONS_URL}>City of South Burlington</Src>).
      </>
    ),
  },
  {
    question: "I moved within South Burlington. Do I need to re-register?",
    answer:
      "Yes — you should update your address so you receive the correct ballot for your district. You can update your address online at mvp.vermont.gov or at your polling place on Election Day. South Burlington spans multiple Vermont House districts, so your address determines which State House race appears on your ballot.",
  },
  {
    question: "I just moved to South Burlington. Can I vote here?",
    answer:
      "Yes, if South Burlington is your primary residence. You can register at your new polling place on Election Day with same-day registration. Update your address at mvp.vermont.gov or register in person.",
  },
  {
    question: "Where do I vote in South Burlington?",
    answer:
      "It depends on your House district: Chittenden-8 votes at the City Hall Senior Center (180 Market Street); Chittenden-9 and Chittenden-11 at F.H. Tuttle Middle School (500 Dorset Street); Chittenden-10 at Chamberlin School (262 White Street); and Chittenden-12 at Orchard School (2 Baldwin Avenue). Not sure of your district? Look it up at mvp.vermont.gov.",
  },
  {
    question: "What are the polling hours?",
    answer:
      "Polls are open from 7:00 AM to 7:00 PM on Election Day.",
  },
  {
    question: "Can I drop my ballot off instead of mailing it?",
    answer: (
      <>
        Yes. Use the 24/7 drop box near the main and back entrances of City Hall (180 Market Street), or bring your
        ballot to your polling place by 7:00 PM on Election Day. Early in-person voting at the Clerk&apos;s Office ended
        at noon the day before the November 3 general election; check with the Clerk for the next one (
        <a href={CITY_ELECTIONS_URL} target="_blank" rel="noopener noreferrer" className="text-sage-600 hover:text-sage-800 underline">
          City of South Burlington, Elections &amp; Voting
        </a>
        ).
      </>
    ),
  },
  {
    question: "How do I reach the South Burlington City Clerk?",
    answer: (
      <>
        The City Clerk&apos;s Office is at City Hall, 180 Market Street. For current hours and contact details, see the{" "}
        <Src href={CITY_ELECTIONS_URL}>City of South Burlington&apos;s Elections &amp; Voting page</Src>.
      </>
    ),
  },
];


export default function HowToVotePage() {
  return (
    <main className="min-h-screen bg-pattern">
      {/* Header */}
      <header className="relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-sage-500 via-sage-600 to-sage-700" />
        <div className="absolute inset-0 opacity-10">
          <div className="absolute top-10 left-10 w-32 h-32 rounded-full bg-white/20 blur-2xl" />
          <div className="absolute bottom-10 right-20 w-48 h-48 rounded-full bg-terracotta-300/30 blur-3xl" />
        </div>

        <div className="relative max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16">
          <div className="animate-fade-in">
            <h1 className="font-display text-3xl sm:text-4xl font-bold text-white mb-3 tracking-tight">
              How to Vote
            </h1>
            <p className="text-sage-100 text-lg max-w-2xl leading-relaxed">
              Registration, ID requirements, mail ballots, and everything else
              South Burlington voters need to know.
            </p>
          </div>
        </div>

        {/* Wave divider */}
        <div className="relative h-6">
          <svg
            className="absolute bottom-0 w-full"
            viewBox="0 0 1440 48"
            fill="none"
            preserveAspectRatio="none"
          >
            <path
              d="M0 48h1440V24C1200 0 960 48 720 24S240 48 0 24v24z"
              className="fill-cream-100"
            />
          </svg>
        </div>
      </header>

      {/* Content */}
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 pb-12 -mt-1">

        {/* Same-Day Registration Highlight */}
        <section className="bg-gradient-to-r from-sage-50 to-sage-100 border border-sage-200 rounded-2xl p-6 sm:p-8 mb-6 animate-fade-in">
          <div className="flex items-start gap-4">
            <div className="flex-shrink-0 w-12 h-12 bg-sage-100 rounded-xl flex items-center justify-center">
              <svg className="w-6 h-6 text-sage-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
            </div>
            <div>
              <h2 className="font-display text-xl font-bold text-sage-800 mb-2">
                Vermont Has Same-Day Voter Registration
              </h2>
              <p className="text-warmgray-700 text-sm leading-relaxed mb-2">
                There is no registration deadline in Vermont. You can register and vote on the same day — including at your polling place on Election Day.
              </p>
              <p className="text-warmgray-600 text-sm leading-relaxed">
                You can also register or update your registration online at{" "}
                <a
                  href="https://mvp.vermont.gov/"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-sage-600 hover:text-sage-800 font-medium transition-colors"
                >
                  mvp.vermont.gov
                  <ExternalLinkIcon />
                </a>
                . Source:{" "}
                <a href={SOS_REGISTRATION_URL} target="_blank" rel="noopener noreferrer" className="text-sage-600 hover:text-sage-800 underline">
                  Vermont Secretary of State
                </a>
                .
              </p>
            </div>
          </div>
        </section>

        {/* Quick Facts */}
        <section className="bg-white rounded-2xl shadow-soft p-6 sm:p-8 mb-6 animate-fade-in">
          <h2 className="font-display text-xl font-bold text-warmgray-800 mb-5">
            Quick Facts
          </h2>
          <div className="grid sm:grid-cols-2 gap-4">
            {[
              { label: "Registration deadline", value: "None — same-day registration" },
              { label: "Photo ID required", value: "No" },
              { label: "Next election", value: "Town Meeting Day: Tuesday, March 2, 2027" },
              { label: "General Election (done)", value: "November 3, 2026" },
              { label: "Primary (done)", value: "August 11, 2026 — see results" },
              { label: "Polling hours", value: "7:00 AM – 7:00 PM" },
              { label: "Mail ballots (general)", value: "Sent automatically to all active registered voters" },
            ].map((fact, i) => (
              <div key={i} className="flex items-start gap-3 p-3 rounded-xl bg-cream-50">
                <div className="w-2 h-2 mt-1.5 bg-sage-400 rounded-full flex-shrink-0" />
                <div>
                  <p className="text-warmgray-600 text-xs font-semibold uppercase tracking-wide">{fact.label}</p>
                  <p className="text-warmgray-800 text-sm font-medium">{fact.value}</p>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Polling Locations */}
        <section className="bg-white rounded-2xl shadow-soft p-6 sm:p-8 mb-6 animate-fade-in">
          <h2 className="font-display text-xl font-bold text-warmgray-800 mb-2">
            South Burlington Polling Locations
          </h2>
          <p className="text-warmgray-600 text-sm mb-4">
            Your assigned location depends on your address.{" "}
            <a
              href="https://mvp.vermont.gov/"
              target="_blank"
              rel="noopener noreferrer"
              className="text-sage-600 hover:text-sage-800 font-medium transition-colors"
            >
              Find yours at mvp.vermont.gov
              <ExternalLinkIcon />
            </a>
          </p>
          <ul className="space-y-2">
            {votingInfo.pollingPlacesByDistrict.map((loc) => (
              <li key={loc.district} className="flex items-center gap-3 text-sm text-warmgray-700">
                <div className="w-8 h-8 bg-sage-100 text-sage-600 rounded-lg flex items-center justify-center flex-shrink-0">
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
                  </svg>
                </div>
                <span>
                  <strong className="font-semibold">{loc.district}:</strong> {loc.name}, {loc.address}
                </span>
              </li>
            ))}
          </ul>
          <p className="text-xs text-warmgray-600 mt-3">
            Polls are open 7 AM &ndash; 7 PM. Source:{" "}
            <a href={votingInfo.pollingPlacesSource.url} target="_blank" rel="noopener noreferrer" className="text-sage-600 hover:text-sage-800 underline">
              {votingInfo.pollingPlacesSource.title}
            </a>
          </p>
        </section>

        {/* FAQ */}
        <section className="mb-6 animate-fade-in">
          <h2 className="font-display text-xl font-bold text-warmgray-800 mb-4">
            Frequently Asked Questions
          </h2>
          <div className="space-y-4">
            {faqs.map((faq, i) => (
              <div key={i} className="bg-white rounded-2xl shadow-soft p-5 sm:p-6">
                <h3 className="font-display font-bold text-warmgray-800 text-sm mb-2">
                  {faq.question}
                </h3>
                <p className="text-warmgray-600 text-sm leading-relaxed">
                  {faq.answer}
                </p>
              </div>
            ))}
          </div>
        </section>

        {/* Official Resources */}
        <section className="bg-white rounded-2xl shadow-soft p-6 sm:p-8 mb-6 animate-fade-in">
          <h2 className="font-display text-xl font-bold text-warmgray-800 mb-4">
            Official Resources
          </h2>
          <div className="grid sm:grid-cols-2 gap-3">
            {[
              { name: "My Voter Page", desc: "Register, find your polling place, request a ballot", url: "https://mvp.vermont.gov/" },
              { name: "VT Secretary of State — Elections", desc: "Official election information", url: "https://sos.vermont.gov/elections/" },
              { name: "SB City Clerk — Elections", desc: "Local election details", url: "https://www.southburlingtonvt.gov/211/Elections-Voting" },
              { name: "SB Election Results", desc: "South Burlington results, posted after polls close", url: "https://www.southburlingtonvt.gov/567/Election-Results" },
            ].map((resource, i) => (
              <a
                key={i}
                href={resource.url}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-3 p-3 rounded-xl bg-sage-50 hover:bg-sage-100 transition-colors"
              >
                <div className="w-9 h-9 bg-sage-100 rounded-lg flex items-center justify-center text-sage-600 flex-shrink-0">
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13.828 10.172a4 4 0 00-5.656 0l-4 4a4 4 0 105.656 5.656l1.102-1.101m-.758-4.899a4 4 0 005.656 0l4-4a4 4 0 00-5.656-5.656l-1.1 1.1" />
                  </svg>
                </div>
                <div>
                  <p className="font-medium text-warmgray-800 text-sm">{resource.name}</p>
                  <p className="text-xs text-warmgray-600">{resource.desc}</p>
                </div>
              </a>
            ))}
          </div>
        </section>

        {/* Footer nav */}
        <div className="flex flex-col sm:flex-row items-center justify-between gap-4 pt-4">
          <Link
            href="/"
            className="inline-flex items-center gap-2 text-sm font-medium text-warmgray-600 hover:text-warmgray-800 border border-warmgray-200 hover:border-warmgray-300 px-5 py-2.5 rounded-lg transition-colors"
          >
            <ArrowLeftIcon />
            Back to Guide
          </Link>
          <Link
            href="/sources"
            className="inline-flex items-center gap-2 text-sm font-medium text-white bg-sage-500 hover:bg-sage-600 px-5 py-2.5 rounded-lg transition-colors"
          >
            Sources & Citations
            <svg
              className="w-4 h-4"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M9 5l7 7-7 7"
              />
            </svg>
          </Link>
        </div>

        {/* Page footer */}
        <div className="mt-8 pt-6 border-t border-warmgray-200 text-center">
          <p className="text-warmgray-600 text-xs">
            sbvoterguide.com &middot; An independent community resource for
            South Burlington, VT
          </p>
        </div>
      </div>
    </main>
  );
}
