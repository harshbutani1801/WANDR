"use client";
import { useState } from "react";
import { review } from "../review";
type RecordRow = {
  id: string;
  reference: string;
  status: string;
  departure: string;
  contact: { email: string; phone: string; name: string };
  travel_request_preferences: { answers: Record<string, string> } | null;
  admin_notes: { body: string }[];
};
export default function Pipeline({ records }: { records: RecordRow[] }) {
  const [search, find] = useState(""),
    [filter, choose] = useState(""),
    [board, toggle] = useState(false);
  const stages = [
    "New",
    "Contacted",
    "Under Review",
    "Planning",
    ...new Set(
      records
        .map((r) => r.status)
        .filter(
          (s) => !["New", "Contacted", "Under Review", "Planning"].includes(s),
        ),
    ),
  ];
  const rows = records.filter(
    (r) =>
      (!filter || r.status === filter) &&
      [r.reference, r.contact.name, r.contact.phone, r.contact.email]
        .join(" ")
        .toLowerCase()
        .includes(search.toLowerCase()),
  );
  function record(r: RecordRow) {
    return (
      <article key={r.id}>
        <strong>{r.contact.name}</strong> · {r.departure} ·{" "}
        <small>{r.status}</small>
        <p>{r.reference}</p>
        <p>
          {r.contact.email} · {r.contact.phone}
        </p>
        <details>
          <summary>Review preferences</summary>
          <dl>
            {Object.entries(r.travel_request_preferences?.answers || {})
              .filter(([, v]) => v)
              .map(([k, v]) => (
                <div key={k}>
                  <dt>{k}</dt>
                  <dd>{String(v).replaceAll("|", ", ")}</dd>
                </div>
              ))}
          </dl>
          {r.admin_notes.map((note, index) => (
            <p key={index}>Internal · {note.body}</p>
          ))}
          {["New", "Contacted", "Under Review"].includes(r.status) && (
            <form action={review}>
              <input type="hidden" name="req" value={r.id} />
              <label>
                Internal note
                <textarea name="note" maxLength={2000} />
              </label>
              <label>
                Next status
                <select name="stage">
                  {r.status === "New" && <option>Contacted</option>}
                  {r.status === "Under Review" ? (
                    <option>Planning</option>
                  ) : (
                    <option>Under Review</option>
                  )}
                </select>
              </label>
              <button>Update enquiry</button>
            </form>
          )}
        </details>
      </article>
    );
  }
  return (
    <>
      <div className="filters">
        <label>
          Search this page
          <input
            type="search"
            value={search}
            onChange={(e) => find(e.target.value)}
            placeholder="Name, email, phone or reference"
          />
        </label>
        <label>
          Status
          <select value={filter} onChange={(e) => choose(e.target.value)}>
            <option value="">All stages</option>
            {stages.map((s) => (
              <option key={s}>{s}</option>
            ))}
          </select>
        </label>
        <button aria-pressed={board} onClick={() => toggle(!board)}>
          Pipeline view
        </button>
      </div>
      <p role="status">
        {rows.length} of {records.length} on this page
      </p>
      {board ? (
        <div className="board">
          {stages
            .filter((s) => !filter || s === filter)
            .map((s) => (
              <section key={s}>
                <h3>
                  {s} · {rows.filter((r) => r.status === s).length}
                </h3>
                {rows.filter((r) => r.status === s).map(record)}
              </section>
            ))}
        </div>
      ) : (
        rows.map(record)
      )}
    </>
  );
}
