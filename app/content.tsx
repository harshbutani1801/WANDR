import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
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
export function Cards() {
  return (
    <div className="cards">
      {Object.entries(categories).map(([k, v], i) => (
        <Link key={k} href={"/experiences/" + k}>
          <small>
            0{i + 1} <ArrowUpRight />
          </small>
          <h3>{k}</h3>
          {v}
        </Link>
      ))}
    </div>
  );
}
export const faq = {
  "Can I rule out a destination?":
    "Yes. Add places to your exclusion list. We treat those as firm limits.",
  "What will I know before paying?":
    "You should receive dates, costs, inclusions, cancellation terms, safety constraints and required documents before committing.",
  "Can I keep the destination secret?":
    "Choose a full surprise or request clues. Agree on the reveal time with your planner.",
  "Do I have to share a room?":
    "No. Make your room preferences clear in your request.",
};
export const steps = {
  "01   Pick your vibe":
    "Tell us your starting city, budget, dates and the kind of day you want to wake up to.",
  "02   Review your trip":
    "A planner researches a destination and proposes a price, travel arrangements and essential requirements. Ask for changes before accepting.",
  "03   Open the envelope":
    "After payment and manual booking confirmation, open your itinerary at the agreed reveal time.",
};
export function Answers({ items = faq }: { items?: Record<string, string> }) {
  return (
    <>
      {Object.entries(items).map(([q, a]) => (
        <details key={q}>
          <summary>{q}</summary>
          <p>{a}</p>
        </details>
      ))}
    </>
  );
}
export function CTA() {
  return (
    <Link className="pill" href="/plan-my-trip">
      Plan my mystery trip <ArrowUpRight size={20} />
    </Link>
  );
}
