import type { Metadata } from "next";
import type { ReactNode } from "react";
import { notFound } from "next/navigation";
import { Body, Card, Ext, GapsLink, GuideFooter, Hero, Section, Sources } from "@/components/guide/Guide";
import { TOWN_MEETING_DAY } from "@/lib/elections";
import { getGuide, guideParams, type GuideSource } from "@/lib/guides";
import { MVP_URL, SOS_MAIL, SOS_REGISTRATION, clerkTitle, guideMetadata, uniqueSources } from "@/lib/guideText";
import { getTown } from "@/lib/towns";

export const dynamicParams = false;
export const generateStaticParams = () => guideParams("how-to-vote");

export function generateMetadata({ params }: { params: { town: string } }): Metadata {
  const g = getGuide(params.town);
  if (!g) return {};
  return guideMetadata(
    g,
    "how-to-vote",
    `How to vote in ${g.name}`,
    `Voting in ${g.name}, Vermont: polling places and hours, ballot drop boxes, early voting, same-day registration and how to reach the ${clerkTitle(g)}.`
  );
}

export default function TownHowToVote({ params }: { params: { town: string } }) {
  const g = getGuide(params.town);
  if (!g) notFound();
  const v = g.voting;
  const clerk = getTown(g.slug)?.clerk;
  const title = clerkTitle(g);

  const facts = [
    { label: "Next election", value: `Town Meeting Day: ${TOWN_MEETING_DAY.label}` },
    { label: "Registration deadline", value: "None. You can register on election day." },
    ...(v.hours ? [{ label: "Polling hours", value: v.hours }] : []),
  ];

  const faqs: { q: string; a: ReactNode; sources?: GuideSource[] }[] = [
    {
      q: "Do I need to register before election day?",
      a: <>No. You can register on any day up to and including election day, even at your polling place. You can also register or update your address at <Ext href={MVP_URL}>mvp.vermont.gov</Ext>.</>,
      sources: [SOS_REGISTRATION],
    },
    {
      q: "Do I need a photo ID to vote?",
      a: "No. Vermont does not require a photo ID to vote. A poll worker will ask for your name and find you on the checklist. If you aren't on it, you can register on the spot.",
    },
    {
      q: "Will I get a ballot in the mail?",
      a: `For November general elections, yes: Vermont mails a ballot to every active registered voter. For Town Meeting Day it depends on the town, so check the early voting details above or ask the ${title}.`,
      sources: [SOS_MAIL],
    },
    {
      q: "When does my ballot have to be back?",
      a: "By 7:00 PM on election day. If you mail it, leave plenty of time.",
      sources: [SOS_MAIL],
    },
    {
      q: `I just moved to ${g.name}. Can I vote here?`,
      a: <>Yes, if {g.name} is your primary residence and you&apos;re eligible to vote. Update your address at <Ext href={MVP_URL}>mvp.vermont.gov</Ext>, or register at your new polling place on election day.</>,
    },
  ];

  return (
    <main className="min-h-screen bg-pattern">
      <Hero g={g} title={`How to vote in ${g.name}`} sub="Where to go, how to vote early, and how to register." />
      <Body>
        <Section title="Quick facts">
          <Card>
            <dl className="grid sm:grid-cols-2 gap-4">
              {facts.map((f) => (
                <div key={f.label} className="p-3 rounded-xl bg-cream-50">
                  <dt className="text-warmgray-600 text-xs font-semibold">{f.label}</dt>
                  <dd className="text-warmgray-800 text-sm font-medium mt-0.5">{f.value}</dd>
                </div>
              ))}
            </dl>
            <Sources sources={uniqueSources(TOWN_MEETING_DAY.sources, [SOS_REGISTRATION], v.sources)} />
          </Card>
        </Section>

        <Section title={v.pollingPlaces.length === 1 ? "Your polling place" : "Polling places"} sub={<>Polling places can change. Before you go, confirm yours on <Ext href={MVP_URL}>My Voter Page</Ext>.</>}>
          <Card>
            {v.pollingPlaces.length ? (
              <ul className="divide-y divide-warmgray-100">
                {v.pollingPlaces.map((p) => (
                  <li key={p.name} className="py-3 first:pt-0 text-sm">
                    <strong className="font-semibold text-warmgray-800">{p.name}</strong>
                    <span className="block text-warmgray-700">{p.address}</span>
                    {p.districts.length > 0 && <span className="block text-warmgray-600">For {p.districts.join(" and ")}</span>}
                  </li>
                ))}
              </ul>
            ) : (
              <p className="text-sm text-warmgray-700">We could not confirm the polling place. Ask the {title}.</p>
            )}
            <Sources sources={v.sources} />
          </Card>
        </Section>

        {(v.earlyVoting || v.dropBox || v.notes) && (
          <Section title="Early voting and drop boxes">
            <Card>
              <dl className="space-y-4 text-sm leading-relaxed">
                {[
                  ["Early voting", v.earlyVoting],
                  ["Ballot drop box", v.dropBox],
                  ["Good to know", v.notes],
                ].map(([label, text]) => text && (
                  <div key={label}>
                    <dt className="font-semibold text-warmgray-800">{label}</dt>
                    <dd className="text-warmgray-700 mt-0.5">{text}</dd>
                  </div>
                ))}
              </dl>
              <Sources sources={v.sources} />
            </Card>
          </Section>
        )}

        {clerk && (
          <Section title={`Contact the ${title}`}>
            <Card>
              <p className="text-sm text-warmgray-700 leading-relaxed">
                {clerk.name && <strong className="block text-warmgray-800">{clerk.name}</strong>}
                {clerk.office && <span className="block">{clerk.office.street}, {clerk.office.city}, {clerk.office.state} {clerk.office.zip}</span>}
                {clerk.phone && <a className="block underline text-sage-700 hover:text-sage-900" href={`tel:+1${clerk.phone.replace(/\D/g, "").slice(-10)}`}>{clerk.phone}</a>}
                {clerk.email && <a className="block underline text-sage-700 hover:text-sage-900 break-all" href={`mailto:${clerk.email}`}>{clerk.email}</a>}
              </p>
              {g.links.elections && <p className="text-sm mt-3"><Ext href={g.links.elections}>{g.name} elections page</Ext></p>}
              <Sources sources={clerk.sources} />
            </Card>
          </Section>
        )}

        <Section title="Common questions">
          <div className="space-y-4">
            {faqs.map((f) => (
              <Card key={f.q}>
                <h3 className="font-display font-bold text-warmgray-800 text-base mb-1.5">{f.q}</h3>
                <p className="text-warmgray-700 text-sm leading-relaxed">{f.a}</p>
                {f.sources && <Sources sources={f.sources} className="mt-2" />}
              </Card>
            ))}
          </div>
        </Section>

        <GapsLink g={g} />
        <GuideFooter g={g} current="how-to-vote" />
      </Body>
    </main>
  );
}
