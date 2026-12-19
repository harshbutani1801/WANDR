import { client, configured } from "@/lib/auth";
import { notFound } from "next/navigation";
export default async function Story({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  if (!configured) notFound();
  const { data } = await (
    await client()
  )
    .from("travel_stories")
    .select("title,body")
    .eq("published", true)
    .eq("slug", (await params).slug)
    .maybeSingle();
  if (!data) notFound();
  return (
    <main className="wrap">
      <h1>{data.title}</h1>
      <p>{data.body}</p>
    </main>
  );
}
