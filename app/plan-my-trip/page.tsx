import { session } from "@/lib/auth";
import Planner from "./planner";
import { categories, vibes } from "../content";
export const metadata = { title: "Plan my trip" };
export default async function Plan({
  searchParams,
}: {
  searchParams: Promise<{
    category?: string;
    vibe?: string;
    personality?: string;
  }>;
}) {
  const account = await session();
  const draft = account
    ? await account.db
        .from("request_drafts")
        .select("answers")
        .eq("owner_id", account.user.id)
        .maybeSingle()
    : null;
  const {
    category = "mystery",
    vibe = "",
    personality = "",
  } = await searchParams;
  return (
    <main className="passport">
      <Planner
        initial={
          draft?.data?.answers || {
            category: Object.hasOwn(categories, category)
              ? category
              : "mystery",
            type:
              (
                {
                  buddy: "Solo",
                  solo: "Solo",
                  couple: "Couple",
                  family: "Family",
                  group: "Friends",
                } as Record<string, string>
              )[category] || "",
            vibe: vibes.some((v) => v[3] === vibe) ? vibe : "",
            personality: [
              "Independent",
              "Adventurous",
              "Relaxed",
              "Social",
            ].includes(personality)
              ? personality
              : "",
            country: "India",
            city: "Ahmedabad",
            state: "Gujarat",
            adults: category === "couple" ? "2" : "1",
            children: "0",
            email: account?.user.email || "",
          }
        }
        linked={!!account}
        ready={
          !!process.env.SUPABASE_SERVICE_ROLE_KEY &&
          !!process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY &&
          !!process.env.NEXT_PUBLIC_SUPABASE_URL
        }
      />
    </main>
  );
}
