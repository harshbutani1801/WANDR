"use client";
import { useState, useTransition } from "react";
import { steps, problem, today, type Answers } from "@/lib/trip";
import { save, submit } from "./actions";
import Link from "next/link";
import { Photo, type Scene } from "../photo";
const pictures: Record<string, Scene> = {
  Mountains: "ridge",
  Beaches: "sea",
  Forests: "camp",
  Adventure: "river",
  Luxury: "stay",
  "Road trips": "road",
  Relaxation: "couple",
  Culture: "market",
  Camping: "camp",
  Resort: "sea",
  "Luxury hotel": "stay",
  Homestay: "market",
  Hostel: "group",
  "Boutique hotel": "couple",
  "Budget hotel": "train",
  Flexible: "road",
};
const questions: Record<string, string> = {
  category: "Choose your trip.",
  adults: "Meet the travellers.",
  country: "Where do we start?",
  start: "When are we escaping?",
  min: "What’s your adventure budget?",
  vibe: "What does your soul crave?",
  scope: "Anywhere to rule out?",
  transport: "How do you like to move?",
  stay: "Where will you wake up?",
  activities: "What fills your day?",
  food: "What’s on the table?",
  personality: "What kind of traveller are you?",
  pace: "Set your rhythm.",
  occasion: "Something to celebrate?",
  mystery: "How much mystery?",
  buddy: "Want a travel buddy?",
  access: "What else should we know?",
  name: "How can we reach you?",
};
const backgrounds: Scene[] = [
  "train",
  "group",
  "road",
  "sea",
  "market",
  "ridge",
  "couple",
  "train",
  "stay",
  "river",
  "market",
  "camp",
  "sea",
  "couple",
  "road",
  "group",
  "train",
  "ridge",
];
export default function Planner({
  initial,
  linked,
  ready,
}: {
  initial: Answers;
  linked: boolean;
  ready: boolean;
}) {
  const [a, set] = useState(initial),
    [i, go] = useState(0),
    [msg, tell] = useState(""),
    [ref, done] = useState(""),
    [busy, start] = useTransition(),
    [id] = useState(() => crypto.randomUUID());
  const all = steps(a),
    fields = all[i];
  function move(n: number) {
    go(n);
    tell("");
    requestAnimationFrame(() => {
      document.getElementById("question")?.focus({ preventScroll: true });
      window.scrollTo(0, 0);
    });
  }
  if (ref)
    return (
      <div className="ticket success" role="status">
        <small>WANDR. / Enquiry received</small>
        <h1>Your adventure starts here.</h1>
        <strong>{ref}</strong>
        <p>
          {a.type} · {a.city} · {a.start} — {a.end}
          <br />
          {a.vibe.replaceAll("|", ", ")} · ₹{a.min}–{a.max} per person
        </p>
        <p>
          Keep this reference. A planner will review your preferences and follow
          up by {a.channel}. No booking or payment has been made.
        </p>
        <Link className="cta" href="/dashboard">
          {linked ? "My trips" : "Sign in to link this request"}
        </Link>
      </div>
    );
  const key = fields?.[0].key;
  return (
    <>
      <div className="questions">
        <small>
          Travel passport · {String(i + 1).padStart(2, "0")} / {all.length + 1}
        </small>
        <progress
          aria-label="Travel passport progress"
          value={i + 1}
          max={all.length + 1}
        />
        <h1 tabIndex={-1} id="question">
          {fields ? questions[key] || fields[0].label : "Review your trip"}
        </h1>
        {!ready && (
          <aside>
            Preview only. Submission requires Supabase configuration.
          </aside>
        )}
        <form
          noValidate
          onSubmit={(e) => {
            e.preventDefault();
            const err = problem(a, fields);
            if (err) return tell(err);
            if (fields) return move(i + 1);
            const trap = String(
              new FormData(e.currentTarget).get("website") || "",
            );
            start(async () => {
              const result = await submit(a, id, trap, linked);
              if (result.reference) {
                done(result.reference);
                window.scrollTo(0, 0);
              } else tell(result.error || "Try again.");
            });
          }}
        >
          <input hidden tabIndex={-1} name="website" autoComplete="off" />
          {fields ? (
            <fieldset key={i} className="grid gap-5">
              {fields.map(({ key, type, label, options, optional }) => {
                const value = a[key] || "";
                const update = (v: string) => set({ ...a, [key]: v });
                return options.length ? (
                  <fieldset key={key}>
                    <legend className="font-bold mb-3">{label}</legend>
                    <div className="flex flex-wrap gap-2">
                      {options.map((o) => (
                        <label key={o} className="choice">
                          <input
                            type={type === "multi" ? "checkbox" : "radio"}
                            name={key}
                            checked={value.split("|").includes(o)}
                            onChange={(e) =>
                              update(
                                type === "radio"
                                  ? o
                                  : [
                                      ...value
                                        .split("|")
                                        .filter((s) => s && s !== o),
                                      e.target.checked ? o : "",
                                    ]
                                      .filter(Boolean)
                                      .join("|"),
                              )
                            }
                          />{" "}
                          {["vibe", "stay"].includes(key) && pictures[o] && (
                            <figure>
                              <Photo
                                scene={pictures[o]}
                                sizes="84px"
                                decorative
                              />
                            </figure>
                          )}
                          {o}
                        </label>
                      ))}
                    </div>
                  </fieldset>
                ) : (
                  <label key={key}>
                    {label}
                    {optional ? " (optional)" : ""}
                    {type === "check" ? (
                      <input
                        className="ml-3 size-5"
                        type="checkbox"
                        checked={value === "yes"}
                        onChange={(e) => update(e.target.checked ? "yes" : "")}
                      />
                    ) : (
                      <input
                        type={type}
                        min={type === "date" ? today() : undefined}
                        value={value}
                        onChange={(e) => update(e.target.value)}
                      />
                    )}
                  </label>
                );
              })}
              {fields[0].key === "start" && a.end >= a.start && a.start && (
                <p>
                  {1 + (Date.parse(a.end) - Date.parse(a.start)) / 86400000}{" "}
                  days · {(Date.parse(a.end) - Date.parse(a.start)) / 86400000}{" "}
                  nights
                </p>
              )}
              {fields[0].key === "mystery" && (
                <p>
                  Essential constraints, safety information and travel document
                  requirements will be disclosed before payment.
                </p>
              )}
              {fields[0].key === "name" && (
                <Link href="/privacy-policy" target="_blank">
                  Privacy notice ↗
                </Link>
              )}
            </fieldset>
          ) : (
            <>
              {all.map((group, n) => (
                <div className="border-b pb-3" key={n}>
                  {group.map((f) => (
                    <div key={f.key}>
                      <strong>{f.label}</strong>{" "}
                      {a[f.key]?.replaceAll("|", ", ") || "—"}
                    </div>
                  ))}
                  <button type="button" onClick={() => move(n)}>
                    Edit step {n + 1}
                  </button>
                </div>
              ))}
            </>
          )}
          <div role="status" className="feedback">
            {msg}
          </div>
          <button disabled={busy || (!ready && !fields)}>
            {busy ? "Working…" : fields ? "Continue →" : "Start my adventure"}
          </button>
          {i > 0 && (
            <button type="button" disabled={busy} onClick={() => move(i - 1)}>
              Previous
            </button>
          )}
          {linked ? (
            <button
              type="button"
              disabled={busy}
              onClick={() =>
                start(async () =>
                  tell(
                    (await save(a))
                      ? "Draft saved. Return here to resume."
                      : "Could not save. Retry.",
                  ),
                )
              }
            >
              Save draft
            </button>
          ) : (
            <span>
              Guest answers stay on this page until submitted. Sign in before
              starting to save a draft.
            </span>
          )}
        </form>
      </div>
      <aside className="passport-photo">
        <Photo scene={backgrounds[i] || "road"} sizes="50vw" decorative />
        <div>
          <small>WANDR. / Personal itinerary</small>
          <h3>{a.city || "Departure"} → ?</h3>
          <p>
            {[a.type, a.category, a.vibe?.replaceAll("|", ", ")]
              .filter(Boolean)
              .join(" · ")}
          </p>
          {a.start && (
            <small>
              {a.start} — {a.end}
            </small>
          )}
        </div>
      </aside>
    </>
  );
}
