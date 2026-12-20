import { notFound } from "next/navigation";
import Link from "next/link";
import { z } from "zod";
import { requireAccount } from "@/lib/auth";
const itinerary = z.object({
  destination: z.string().min(1),
  packing: z.string().optional(),
  emergency: z.string().optional(),
  days: z.array(z.string()).optional(),
});
export default async function Reveal({
  params,
}: {
  params: Promise<{ reference: string }>;
}) {
  const { db, user } = await requireAccount();
  const { reference } = await params;
  const { data: times } = await db.rpc("my_reveal_schedule");
  if (
    !times?.some(
      (t: { reference: string; released: boolean }) =>
        t.reference === reference && t.released,
    )
  )
    notFound();
  const { data } = await db
    .from("travel_requests")
    .select(
      "bookings!inner(confirmed_at,trip_reveals!inner(customer_itinerary,reveal_at))",
    )
    .eq("owner_id", user.id)
    .eq("reference", reference)
    .lte("bookings.confirmed_at", new Date().toISOString())
    .lte("bookings.trip_reveals.reveal_at", new Date().toISOString())
    .maybeSingle();
  const release = data?.bookings.flatMap((b) => [b.trip_reveals].flat())[0];
  if (!release) notFound();
  const plan = itinerary.safeParse(release.customer_itinerary);
  return (
    <main className="wrap account">
      <Link href="/dashboard">← My trips</Link>
      <h1>The secret is out.</h1>
      {plan.success ? (
        <details className="envelope">
          <summary>
            <span>WANDR.</span>
            <b>Open your itinerary</b>
            <small>Personal travel passport</small>
          </summary>
          <div className="insert">
            <h2>{plan.data.destination}</h2>
            {plan.data.packing && <p>Pack · {plan.data.packing}</p>}
            {plan.data.days?.map((day, i) => (
              <p key={i}>
                Day {i + 1} · {day}
              </p>
            ))}
            {plan.data.emergency && (
              <p>Emergency contact · {plan.data.emergency}</p>
            )}
          </div>
        </details>
      ) : (
        <p>Contact your planner for your full itinerary.</p>
      )}
    </main>
  );
}
