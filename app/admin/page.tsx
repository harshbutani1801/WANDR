import { requireAccount } from "@/lib/auth";
import Link from "next/link";
import Pipeline from "./pipeline";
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
    <main className="wrap ops">
      <details>
        <summary>Staff navigation</summary>
        <Link href="/dashboard">← My account</Link> ·{" "}
        <Link href="/admin">Latest enquiries</Link>
      </details>
      <h1>Enquiries {count}</h1>
      {query.failed && (
        <p role="alert">Update failed. Refresh and check the current status.</p>
      )}
      {query.updated && <p role="status">Enquiry updated.</p>}
      {error ? (
        <p>Unable to load enquiries. Please reload.</p>
      ) : data.length ? (
        <Pipeline
          records={data.map((r) => ({
            ...r,
            travel_request_preferences: Array.isArray(
              r.travel_request_preferences,
            )
              ? r.travel_request_preferences[0]
              : r.travel_request_preferences,
          }))}
        />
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
