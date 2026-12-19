import { requireAccount } from "@/lib/auth";
import { logout } from "../actions";
import Link from "next/link";
import { claim } from "../review";
export default async function Dashboard({
  searchParams,
}: {
  searchParams: Promise<{ claim?: string }>;
}) {
  const result = (await searchParams).claim;
  const { db, user, admin } = await requireAccount();
  const { data, error } = await db
    .from("travel_requests")
    .select("reference,status,departure")
    .eq("owner_id", user.id)
    .order("created_at", { ascending: false })
    .limit(30);
  return (
    <main className="wrap">
      <small>{user.email}</small>
      <h1>Your trips</h1>
      {admin && <Link href="/admin">Staff workspace →</Link>}
      {error ? (
        <p>Unable to load trips. Please reload.</p>
      ) : data.length ? (
        data.map((r) => (
          <article key={r.reference}>
            {r.departure} · {r.status}
            <p>{r.reference}</p>
          </article>
        ))
      ) : (
        <p>No trips yet.</p>
      )}
      <Link className="pill" href="/plan-my-trip">
        Start planning
      </Link>
      <form action={claim}>
        {result && (
          <p role="status">
            {result === "ok"
              ? "Trip linked."
              : "Could not link. Check the reference and verified email."}
          </p>
        )}
        <label>
          Guest enquiry reference (same verified email)
          <input name="reference" required maxLength={34} />
        </label>
        <button>Link my enquiry</button>
      </form>
      <form action={logout}>
        <button>Sign out</button>
      </form>
    </main>
  );
}
