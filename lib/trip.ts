import { z } from "zod";
export type Answers = Record<string, string>;
type Field = {
  key: string;
  label: string;
  type: string;
  options: string[];
  optional: boolean;
};
function f(
  key: string,
  label: string,
  type = "text",
  options = "",
  optional = false,
): Field {
  return {
    key,
    label,
    type,
    options: options ? options.split("|") : [],
    optional,
  };
}
const opt = (k: string, l: string) => f(k, l, "text", "", true);
const pick = (k: string, l: string, o: string) => f(k, l, "radio", o);
const multi = (k: string, l: string, o: string) => f(k, l, "multi", o);
export function steps(a: Answers) {
  const solo = a.type === "Solo";
  const eligible =
    solo && a.adult === "Yes" && a.children === "0" && a.adults === "1";
  return [
    [
      f(
        "category",
        "Experience",
        "radio",
        "mystery|solo|couple|group|family|adventure|luxury|weekend|buddy",
      ),
      pick(
        "type",
        "Who’s coming?",
        "Solo|Couple|Friends|Family|Corporate|Other",
      ),
    ],
    [
      f("adults", "Adults", "number"),
      f("children", "Children", "number"),
      pick("adult", "Are you at least 18?", "Yes|No"),
      f("ages", "Age groups"),
      ...(!solo ? [f("group", "Group composition")] : []),
    ],
    [
      f("country", "Country"),
      f("state", "State"),
      f("city", "Departure city"),
      opt("point", "Preferred station or airport"),
      opt("alternatives", "Other departure cities"),
    ],
    [
      f("start", "Departure", "date"),
      f("end", "Return", "date"),
      pick("flexible", "Flexible dates?", "Yes|No"),
    ],
    [
      f("min", "Minimum per person (₹)", "number"),
      f("max", "Maximum per person (₹)", "number"),
      pick("stretch", "Budget flexibility", "Firm|Up to 10%|Discuss"),
      multi(
        "includes",
        "Include in budget",
        "Transport|Stays|Meals|Activities|Planning only",
      ),
    ],
    [
      multi(
        "vibe",
        "Choose your vibe",
        "Mountains|Beaches|Forests|Nature|Adventure|Luxury|Nightlife|Culture|Spiritual|Relaxation|Road trips|Camping|Surprise me",
      ),
    ],
    [
      pick("scope", "How far?", "Domestic|International|Either"),
      opt("region", "Preferred regions"),
      opt("visited", "Already visited"),
      opt("excluded", "Never send me to (hard restrictions)"),
    ],
    [
      multi(
        "transport",
        "Getting there",
        "Flight|Train|Bus|Private vehicle|Rental vehicle|Flexible",
      ),
    ],
    [
      multi(
        "stay",
        "Where to stay",
        "Hostel|Homestay|Budget hotel|Boutique hotel|Resort|Luxury hotel|Camping|Flexible",
      ),
    ],
    [
      multi(
        "activities",
        "What sounds good?",
        "Trekking|Sightseeing|Adventure sports|Local food|Nightlife|Shopping|Photography|Wildlife|Relaxation|Culture|Surprise me",
      ),
      opt("avoid", "Activities to avoid"),
    ],
    [
      multi(
        "food",
        "Food preferences",
        "Vegetarian|Vegan|Jain|Non-vegetarian|No preference",
      ),
      opt("diet", "Optional dietary restrictions and allergies"),
    ],
    [
      multi(
        "personality",
        "Travel personality",
        "Introvert|Extrovert|Ambivert|Adventurous|Relaxed|Spontaneous|Organised|Social|Independent",
      ),
      opt("bio", "About you"),
    ],
    [
      pick(
        "pace",
        "Daily pace",
        "Slow and relaxed|Balanced|Packed with activities|Flexible",
      ),
    ],
    [
      pick(
        "occasion",
        "Special occasion",
        "Birthday|Anniversary|Honeymoon|Graduation|Celebration|None|Other",
      ),
    ],
    [
      pick(
        "mystery",
        "How much mystery?",
        "Full mystery|Mystery with clues|Partial reveal|Destination known after proposal approval",
      ),
      f("timing", "Preferred reveal timing"),
    ],
    ...(eligible
      ? [
          [
            pick(
              "buddy",
              "Travel buddy",
              "No travel buddy|One travel companion|Small travel group",
            ),
            ...(a.buddy && a.buddy !== "No travel buddy"
              ? [
                  f("age", "Your age", "number"),
                  f("gender", "Preferred companion gender or no preference"),
                  f("low", "Minimum companion age", "number"),
                  f("high", "Maximum companion age", "number"),
                  f("languages", "Languages"),
                  f("smoking", "Smoking preferences"),
                  f("drinking", "Drinking preferences"),
                  f("room", "Room sharing"),
                  opt("limits", "Non-negotiable preferences"),
                ]
              : []),
          ],
        ]
      : []),
    [
      opt("access", "Accessibility needs"),
      opt("limitations", "Travel limitations"),
      opt("requests", "Other requests"),
    ],
    [
      f("name", "Full name"),
      f("email", "Email", "email"),
      f("phone", "Phone", "tel"),
      pick("channel", "Contact me by", "Email|Phone|WhatsApp"),
      f("whatsapp", "I agree to WhatsApp messages", "check", "", true),
      f(
        "consent",
        "I agree to the privacy notice and processing my answers to plan this trip",
        "check",
      ),
    ],
  ];
}
export function today() {
  return new Date(Date.now() + 19800000).toISOString().slice(0, 10);
}
export function problem(a: Answers, fields = steps(a).flat()) {
  for (const { key, label, type, optional, options } of fields) {
    const v = a[key]?.trim();
    if (!v && optional) continue;
    if (!v || v.length > 600)
      return "Please complete " + label + " (up to 600 characters).";
    if (
      options.length &&
      !(type === "multi" ? v.split("|") : [v]).every((s) => options.includes(s))
    )
      return "Check " + label;
    if (type === "number" && !/^\d{1,8}$/.test(v))
      return "Enter a whole number for " + label;
    if (type === "check" && v !== "yes") return "Please confirm consent.";
    if (type === "date" && (!z.iso.date().safeParse(v).success || v < today()))
      return "Choose a valid date from today onwards.";
    if (type === "email" && !z.email().max(254).safeParse(v).success)
      return "Check your email address.";
    if (type === "tel" && !/^\+?[0-9]{8,15}$/.test(v))
      return "Use 8–15 digits and an optional leading +.";
    if (
      key === "children" &&
      (+a.adults < 1 ||
        +a.adults + +v > 100 ||
        (a.type === "Solo" && (a.adults !== "1" || v !== "0")))
    )
      return "Include an adult, up to 100 travellers. Solo requires one adult only.";
    if (key === "end" && v < a.start)
      return "Return must be on or after departure.";
    if (key === "max" && (+v < +a.min || +v === 0))
      return "Check your budget range.";
    if (
      ["age", "low", "high"].includes(key) &&
      (+v < 18 || +v > 120 || (key === "high" && +v < +a.low))
    )
      return "Choose valid adult ages.";
    if (key === "channel" && v === "WhatsApp" && a.whatsapp !== "yes")
      return "Please opt in or choose another channel.";
  }
  return "";
}
export function clean(a: Answers) {
  return Object.fromEntries(
    steps(a)
      .flat()
      .map(({ key }) => [key, a[key]?.trim() || ""]),
  );
}
