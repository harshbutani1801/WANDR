import Countdown from "./countdown";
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
    .select(
      "reference,status,departure,return_date,travel_request_status_history(status,created_at)",
    )
    .eq("owner_id", user.id)
    .order("created_at", { ascending: false })
    .limit(30);
  const schedule = await db.rpc("my_reveal_schedule");
  const dates: { reference: string; reveal_at: string; released: boolean }[] =
    schedule.data || [];
  return (
    <main className="wrap account">
      <small>WANDR. / Personal passport · {user.email}</small>
      <h1>My trips.</h1>
      <Link href="/contact">Contact support ↗</Link>
      {admin && <Link href="/admin">Staff workspace →</Link>}
      {error ? (
        <p>Unable to load trips. Please reload.</p>
      ) : data.length ? (
        data.map((r) => (
          <article className="ticket" key={r.reference}>
            <small>Mystery trip / Travel request</small>
            <h3>
              {r.departure} → {r.return_date}
            </h3>
            <strong>{r.status}</strong>
            <p>{r.reference}</p>
            {dates
              .filter((t) => t.reference === r.reference)
              .map((t) =>
                t.released ? (
                  <Link
                    className="cta"
                    key={t.reveal_at}
                    href={"/dashboard/reveal/" + r.reference}
                  >
                    Reveal destination →
                  </Link>
                ) : (
                  <Countdown key={t.reveal_at} date={t.reveal_at} />
                ),
              )}
            {schedule.error && r.status === "Bookings Confirmed" && (
              <p>Reveal schedule unavailable. Please contact your planner.</p>
            )}
            <details>
              <summary>Journey timeline</summary>
              {r.travel_request_status_history
                .sort((a, b) => a.created_at.localeCompare(b.created_at))
                .map((t) => (
                  <p key={t.created_at}>
                    {new Date(t.created_at).toLocaleDateString("en-IN", {
                      timeZone: "Asia/Kolkata",
                    })}{" "}
                    · {t.status}
                  </p>
                ))}
            </details>
          </article>
        ))
      ) : (
        <p>Your passport is ready for its first trip.</p>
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
