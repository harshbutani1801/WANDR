import Link from "next/link";
import { notFound } from "next/navigation";
import { Answers, Cards, steps, CTA } from "../content";
import { configured, client } from "@/lib/auth";
import { authenticate } from "../actions";
const legal: Record<string, string> = {
  "privacy-policy":
    "Travel preferences and contact details are collected for trip planning. Add retention periods, processors, contact details and rights procedures before launch.",
  "terms-and-conditions":
    "A request is an enquiry. Define acceptance, vendor responsibilities and traveller obligations in the final agreement.",
  "refund-policy":
    "Document eligible amounts, processing timelines and original payment method before accepting payment.",
  "cancellation-policy":
    "Set supplier deductions, cutoffs and cancellation instructions in each proposal.",
};
const pages: Record<string, string> = {
  about:
    "We started with a question in Ahmedabad. What if choosing a feeling could replace weeks of searching for a place? Our aim is to make discovery easier while keeping cost, consent and personal limits clear. Tell your planner about accessibility needs and ask for safety information before committing.",
  experiences: "",
  faq: "",
  "how-it-works": "",
  "travel-buddy":
    "For solo adults aged 18 and over. Request a companion or small group. Matching is not yet open. Contact sharing requires mutual consent. Identity checks are separate from compatibility.",
  stories: "",
  testimonials: "Verified reviews will appear after completed trips.",
  contact: "Use the trip planner for travel enquiries.",
  login: "Sign in",
  register: "Create account",
  "forgot-password": "Request reset code",
  reset: "Reset password",
  ...legal,
};
type Props = {
  params: Promise<{ slug: string }>;
  searchParams: Promise<{ error?: string; sent?: string }>;
};
export async function generateMetadata({ params }: Props) {
  const { slug } = await params;
  return {
    title: slug.replaceAll("-", " "),
    alternates: { canonical: "/" + slug },
  };
}
export default async function Page({ params, searchParams }: Props) {
  const { slug } = await params;
  if (!Object.hasOwn(pages, slug)) notFound();
  const auth = ["login", "register", "forgot-password", "reset"].includes(slug);
  const query = await searchParams;
  if (auth)
    return (
      <main className="panel">
        <h1>{pages[slug]}</h1>
        {!configured ? (
          <p>Account access is unavailable until Supabase is configured.</p>
        ) : (
          <form action={authenticate}>
            {query.error && (
              <p role="alert">
                Could not complete this step. Check your details and try again.
              </p>
            )}
            {query.sent && (
              <p>Check your email for confirmation instructions.</p>
            )}
            <input type="hidden" name="mode" value={slug} />
            <label>
              Email
              <input name="email" type="email" required />
            </label>
            {slug === "reset" && (
              <label>
                Code sent if the email is registered
                <input name="token" required />
              </label>
            )}
            {slug !== "forgot-password" && (
              <label>
                Password · 12 characters minimum
                <input
                  type="password"
                  name="password"
                  required
                  minLength={12}
                  maxLength={128}
                />
              </label>
            )}
            <button>{pages[slug]}</button>
          </form>
        )}
        <nav className="flex flex-wrap gap-4">
          <Link href="/login">Sign in</Link>
          <Link href="/register">Register</Link>
          <Link href="/forgot-password">Forgot password?</Link>
        </nav>
      </main>
    );
  const stories =
    slug === "stories" && configured
      ? await (
          await client()
        )
          .from("travel_stories")
          .select("title,slug")
          .eq("published", true)
          .limit(20)
      : null;
  return (
    <main className="wrap">
      <h1>{slug.replaceAll("-", " ")}</h1>
      {legal[slug] && (
        <strong>
          Draft template · Requires professional review before commercial launch
        </strong>
      )}
      <p>{pages[slug]}</p>
      {slug === "stories" &&
        (stories?.error
          ? "Cannot load stories. Please retry."
          : stories?.data?.length
            ? stories.data.map((s) => (
                <article key={s.slug}>
                  <Link href={"/stories/" + s.slug}>{s.title}</Link>
                </article>
              ))
            : "Our first field notes are coming soon.")}
      {slug === "faq" && <Answers />}
      {slug === "how-it-works" && <Answers items={steps} />}
      {slug === "experiences" && <Cards />}
      {slug === "travel-buddy" ? (
        <Link className="pill" href="/plan-my-trip?category=buddy">
          Start a solo enquiry
        </Link>
      ) : (
        <div>
          <CTA />
        </div>
      )}
    </main>
  );
}
