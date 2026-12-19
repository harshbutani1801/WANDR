"use client";
import { useState, useTransition } from "react";
import { steps, problem, today, type Answers } from "@/lib/trip";
import { save, submit } from "./actions";
import Link from "next/link";
import { Compass } from "lucide-react";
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
    window.scrollTo(0, 0);
  }
  if (ref)
    return (
      <>
        <h1>Your adventure starts here.</h1>
        <p>
          Enquiry received. Keep your reference <strong>{ref}</strong>.
        </p>
      </>
    );
  return (
    <>
      <small>
        <Compass /> Step {i + 1} / {all.length + 1}
      </small>
      <progress
        className="w-full accent-lime-600"
        value={i + 1}
        max={all.length + 1}
      />
      {!ready && (
        <p>Preview only. Submission requires Supabase configuration.</p>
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
            if (result.reference) done(result.reference);
            else tell(result.error || "Try again.");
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
                      <label
                        key={o}
                        className="p-3 rounded-xl border border-gray-400 has-checked:bg-lime-200 cursor-pointer"
                      >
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
                {1 + (Date.parse(a.end) - Date.parse(a.start)) / 86400000} days
                · {(Date.parse(a.end) - Date.parse(a.start)) / 86400000} nights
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
            <h1>Review your trip</h1>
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
        <div role="status">{msg}</div>
        <button disabled={busy || (!ready && !fields)}>
          {busy ? "Working…" : fields ? "Continue →" : "Submit enquiry"}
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
    </>
  );
}
