import Link from "next/link";
import { ArrowUpRight, ArrowDown } from "lucide-react";
import { Photo, type Scene } from "./photo";
export const categories = {
  mystery:
    "Leave the map to us. Set your limits and choose when to open the envelope.",
  solo: "Take the slow train, linger at a café or spend a morning on the trail at your own pace.",
  couple:
    "Make space for two with private stays, quiet dinners and time away from the schedule.",
  group: "Gather your friends. Tell us which adventures everyone can agree on.",
  family: "Plan around little legs, early bedtimes and easy transfers.",
  adventure:
    "Choose your terrain and tell us how far you want to push yourself.",
  luxury: "Request distinctive stays, private transfers and unhurried meals.",
  weekend: "Start after work and get home before Monday with a short escape.",
  buddy:
    "Travel solo with the option to meet an adult companion by mutual agreement.",
};
export const scenes: Record<string, Scene> = {
  mystery: "road",
  solo: "ridge",
  couple: "couple",
  group: "group",
  family: "train",
  adventure: "river",
  luxury: "stay",
  weekend: "sea",
  buddy: "camp",
};
export const vibes = [
  ["Into the mountains", "ridge", "adventure", "Mountains"],
  ["Somewhere coastal", "sea", "mystery", "Beaches"],
  ["Into the wild", "camp", "adventure", "Forests"],
  ["Beyond the ordinary", "river", "adventure", "Adventure"],
  ["Slow escapes", "couple", "weekend", "Relaxation"],
  ["Luxury escapes", "stay", "luxury", "Luxury"],
  ["Adventures with strangers", "road", "buddy", "Road trips"],
] as const;
export function Chapter({
  n,
  children,
}: {
  n: string;
  children: React.ReactNode;
}) {
  return (
    <small className="chapter">
      <b>{n}</b>
      {children}
    </small>
  );
}
export function CTA({
  href = "/plan-my-trip",
  children = "Start your journey",
}: {
  href?: string;
  children?: React.ReactNode;
}) {
  return (
    <Link className="cta" href={href}>
      {children}
      <ArrowUpRight size={20} />
    </Link>
  );
}
export function Gallery() {
  return (
    <div className="gallery">
      {vibes.map(([name, scene, category, vibe], i) => (
        <Link
          key={scene}
          href={
            "/plan-my-trip?category=" +
            category +
            "&vibe=" +
            encodeURIComponent(vibe)
          }
        >
          <figure>
            <Photo scene={scene} />
          </figure>
          <div>
            <small>0{i + 1}</small>
            {name}
            <ArrowUpRight />
          </div>
        </Link>
      ))}
    </div>
  );
}
export function Cards() {
  return (
    <div className="directory">
      {Object.entries(categories).map(([k, v], i) => (
        <Link key={k} href={"/experiences/" + k}>
          <small>0{i + 1}</small>
          <h3>{k}</h3>
          <span>{v}</span>
          <ArrowUpRight />
        </Link>
      ))}
    </div>
  );
}
export const faq = {
  "How does mystery travel work?":
    "Choose dates, a budget and your favourite ways to spend a day. Our planners research a place that fits. You review the experience and costs before deciding.",
  "When will I know where I’m going?":
    "Choose your reveal timing in the planner. Agree on it with your planner before paying. You can ask for clues or an earlier reveal.",
  "What’s included in my budget?":
    "Choose which transport, accommodation, meals and activities you want covered. Check the proposal for itemised inclusions and exclusions.",
  "How do payments work?":
    "An enquiry is free. Check the total, advance and balance schedule in your proposal before accepting. Payment and vendor confirmation are separate steps.",
  "What if I have to cancel?":
    "Ask your planner for the supplier deadlines and deductions before approving. If your plans change, contact them using your enquiry reference.",
  "How does travel buddy safety work?":
    "Only adults can request matching. Both travellers must agree to a match and separately consent to sharing details. Discuss boundaries and meet in public. Matching is not open yet.",
  "Can I get an emergency reveal?":
    "Agree on an emergency contact and early reveal process with your planner before departure. Automatic emergency access is not available here.",
  "Where can I get support?":
    "Reply to your planner with your reference. For a new travel enquiry, start the questionnaire. Signed-in customers can check request status in My Trips.",
};
export function Answers() {
  return (
    <div className="faq">
      {Object.entries(faq).map(([q, a]) => (
        <details key={q}>
          <summary>{q}</summary>
          <p>{a}</p>
        </details>
      ))}
    </div>
  );
}
const itinerary = [
  [
    "Tell us your vibe.",
    "Set dates, a per-person budget and the places you want to rule out.",
  ],
  [
    "We design your mystery adventure.",
    "A planner researches routes, stays and experiences built around your answers.",
  ],
  [
    "Approve your personalised proposal.",
    "Review inclusions, documents, safety, cancellation terms and the full price. Ask for changes or approve and pay the agreed advance.",
  ],
  [
    "We take care of the bookings.",
    "Our team confirms each reservation with suppliers. Follow the balance schedule in your proposal.",
  ],
  [
    "The destination is revealed.",
    "At the agreed time, discover the place and your day-by-day plan.",
  ],
  [
    "Go somewhere unforgettable.",
    "Leave a little room in the day for something you never thought to put on a list.",
  ],
];
export function Timeline() {
  return (
    <section className="forest" id="route">
      <div className="shell split">
        <div>
          <Chapter n="04">How it works</Chapter>
          <h2>
            From here
            <br />
            to who
            <br />
            knows<span>.</span>
          </h2>
          <ArrowDown size={42} />
        </div>
        <ol className="timeline">
          {itinerary.map(([title, copy], i) => (
            <li key={title}>
              <small>0{i + 1}</small>
              <h3>{title}</h3>
              <p>{copy}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
export function Envelope() {
  return (
    <section className="shell split reveal">
      <div>
        <Chapter n="05">The mystery experience</Chapter>
        <h2>
          The secret
          <br />
          is yours.
        </h2>
        <p>
          Try a sample reveal. Your own destination stays sealed until the
          agreed time.
        </p>
      </div>
      <details className="envelope">
        <summary>
          <span>WANDR.</span>
          <b>Destination classified.</b>
          <small>Sample · Open / close</small>
        </summary>
        <div className="insert">
          <Photo scene="stay" />
          <strong>Coorg, India</strong>
          <small>Sample itinerary</small>
          <p>
            Day 01 · Walk the coffee trails. Pack a rain jacket and shoes with
            grip.
          </p>
        </div>
      </details>
    </section>
  );
}
export function Tribe() {
  return (
    <section className="tribe">
      <figure>
        <Photo scene="group" sizes="100vw" />
      </figure>
      <div className="shell">
        <Chapter n="06">Find your people</Chapter>
        <h2>
          Strangers today.
          <br />
          Travel buddies tomorrow.
        </h2>
        <p>
          Going solo? Request a companion who shares your pace and interests.
          For adults only, with mutual approval and separate consent to share
          contact details.
        </p>
        <CTA href="/travel-buddy">Find my travel tribe</CTA>
      </div>
    </section>
  );
}
export const notes = [
  [
    "window-seat",
    "The long way through the hills",
    "Inspiration",
    "hills",
    "Pick a morning train and keep the first afternoon free. Long before you reach the station, watch for the first patch of tea bushes between the trees. A window seat gives you a way to remember the journey that a pin on a map never will.",
  ],
  [
    "carry-on",
    "Packing for a place you can’t name",
    "Packing guide",
    "bag",
    "Ask for the temperature range, luggage limits and walking conditions. Start with comfortable shoes and a light layer. Put essential documents, medication and a spare change of clothes in your hand luggage. Leave a little room for the return.",
  ],
  [
    "chai",
    "Why we leave a morning empty",
    "Behind the scenes",
    "market",
    "An itinerary can tell you where to eat. It can’t predict the conversation that starts while you wait for your chai. When we plan a slow escape, we leave a morning loose enough to follow a recommendation from the next table.",
  ],
] as const;
export function Journal() {
  return (
    <div className="journal">
      {notes.map(([slug, title, label, scene]) => (
        <Link href={"/stories/field-" + slug} key={slug}>
          <figure>
            <Photo scene={scene} />
          </figure>
          <small>{label} ↗</small>
          <h3>{title}</h3>
        </Link>
      ))}
    </div>
  );
}
