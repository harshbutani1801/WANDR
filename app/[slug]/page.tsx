import Link from "next/link";
import { notFound } from "next/navigation";
import {
  Answers,
  Cards,
  Timeline,
  Envelope,
  CTA,
  Gallery,
  Journal,
  Chapter,
} from "../content";
import { configured, client } from "@/lib/auth";
import { authenticate } from "../actions";
import { Photo, type Scene } from "../photo";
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

  const titles: Record<string, string> = {
    about: "The art of getting lost.",
    experiences: "Pick a feeling.",
    faq: "Before you go.",
    stories: "The WANDR. Journal",
    "travel-buddy": "Find your people.",
    "how-it-works": "You choose the vibe. We choose the destination.",
    testimonials: "Real stories.",
    contact: "Get in touch.",
  };
  const images: Record<string, Scene> = {
    about: "road",
    "travel-buddy": "group",
    contact: "market",
    testimonials: "couple",
  };
  return (
    <main className="inside">
      <section className={"shell " + (images[slug] ? "split intro" : "spread")}>
        {images[slug] && (
          <figure>
            <Photo scene={images[slug]} eager />
          </figure>
        )}
        <div>
          <Chapter n="W.">{slug.replaceAll("-", " ")}</Chapter>
          <h1>{titles[slug] || slug.replaceAll("-", " ")}</h1>
          {legal[slug] && (
            <strong>
              Draft template · Requires professional review before commercial
              launch
            </strong>
          )}
          {pages[slug] && <p>{pages[slug]}</p>}
          {slug === "travel-buddy" && (
            <>
              <h3>How do you travel?</h3>
              <div className="traits">
                {["Independent", "Adventurous", "Relaxed", "Social"].map(
                  (t) => (
                    <Link
                      key={t}
                      href={"/plan-my-trip?category=buddy&personality=" + t}
                    >
                      {t} ↗
                    </Link>
                  ),
                )}
              </div>
              <p>
                Choose a travel style to start a solo request. We ask about
                dates, interests, pace, budget and room sharing. Both travellers
                must approve a match and agree separately before sharing contact
                details.
              </p>
              <details>
                <summary>Safety and boundaries</summary>
                <p>
                  Keep personal documents private. Meet in public and let a
                  trusted person know your plans. Raise concerns with your
                  planner. In-app reporting and blocking are unavailable while
                  matching is closed.
                </p>
              </details>
            </>
          )}
          {slug === "experiences" && (
            <>
              <Gallery />
              <h2>Travel your way.</h2>
              <Cards />
            </>
          )}
          {slug === "stories" && (
            <>
              <Journal />
              {stories?.error ? (
                <p>Cannot load published stories. Please retry.</p>
              ) : (
                stories?.data?.map((s) => (
                  <article key={s.slug}>
                    <Link href={"/stories/" + s.slug}>{s.title} ↗</Link>
                  </article>
                ))
              )}
            </>
          )}
          {slug === "faq" && <Answers />}
          {slug === "contact" && (
            <>
              <p>
                Already planning a trip? Reply to your planner with the
                reference on your confirmation ticket.
              </p>
              <Link href="/dashboard">Check my trips ↗</Link>
              <p>
                <Link href="/faq">Browse support questions ↗</Link>
              </p>
            </>
          )}
          {slug !== "how-it-works" && (
            <div className="mt-8">
              {slug === "travel-buddy" ? (
                <CTA href="/plan-my-trip?category=buddy">
                  Start a solo enquiry
                </CTA>
              ) : (
                <CTA />
              )}
            </div>
          )}
        </div>
      </section>
      {slug === "how-it-works" && (
        <>
          <Timeline />
          <Envelope />
          <div className="shell pb-16">
            <CTA />
          </div>
        </>
      )}
    </main>
  );
}
