import { client, configured } from "@/lib/auth";
import { notFound } from "next/navigation";
import { notes, CTA } from "../../content";
import { Photo } from "../../photo";
export default async function Story({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const { data, error } = configured
    ? await (
        await client()
      )
        .from("travel_stories")
        .select("title,body")
        .eq("published", true)
        .eq("slug", slug)
        .maybeSingle()
    : { data: null, error: null };
  if (error) throw new Error("Unable to load story");
  const note = notes.find((n) => "field-" + n[0] === slug);
  if (!data && !note) notFound();
  return (
    <main className="shell split intro">
      <figure>
        <Photo scene={note?.[3] || "road"} eager />
      </figure>
      <div>
        <small>WANDR. Journal</small>
        <h1>{data?.title || note?.[1]}</h1>
        <p className="whitespace-pre-line">{data?.body || note?.[4]}</p>
        <CTA />
      </div>
    </main>
  );
}
