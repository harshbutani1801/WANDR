import { requireAccount } from "@/lib/auth";
import Link from "next/link";
import { review } from "../review";
export default async function Admin({
  searchParams,
}: {
  searchParams: Promise<{ failed?: string; updated?: string; page?: string }>;
}) {
  const query = await searchParams;
  const page = Math.min(100000, Math.max(1, parseInt(query.page || "1") || 1));
  const { db } = await requireAccount(true);
  const { data, error, count } = await db
    .from("travel_requests")
    .select(
      "id,reference,departure,status,contact,travel_request_preferences(answers),admin_notes(body)",
      { count: "exact" },
    )
    .order("created_at", { ascending: false })
    .range((page - 1) * 30, page * 30 - 1);
  return (
    <main className="wrap">
      <Link href="/dashboard">← My account</Link>
      <h1>Enquiries {count}</h1>
      {query.failed && (
        <p role="alert">Update failed. Refresh and check the current status.</p>
      )}
      {query.updated && <p role="status">Enquiry updated.</p>}
      {error ? (
        <p>Unable to load enquiries. Please reload.</p>
      ) : data.length ? (
        data.map((r) => (
          <article key={r.id}>
            <strong>{r.contact.name}</strong> · {r.departure} · {r.status}
            <p>{r.reference}</p>
            <p>
              {r.contact.email} · {r.contact.phone}
            </p>
            <details>
              <summary>Review preferences</summary>
              <pre className="whitespace-pre-wrap break-all">
                {JSON.stringify(r.travel_request_preferences, null, 2)}
              </pre>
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
        ))
      ) : (
        <p>No enquiries yet.</p>
      )}
      {page > 1 && <Link href={"/admin?page=" + (page - 1)}>Previous </Link>}
      {(count || 0) > page * 30 && (
        <Link href={"/admin?page=" + (page + 1)}>Next</Link>
      )}
    </main>
  );
}
