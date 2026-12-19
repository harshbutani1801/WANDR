"use server";
import { headers } from "next/headers";
import { after } from "next/server";
import { dispatch } from "@/lib/mail";
import { createHmac } from "node:crypto";
import { createClient } from "@supabase/supabase-js";
import { session, configured } from "@/lib/auth";
import { z } from "zod";
import { clean, problem } from "@/lib/trip";
const schema = z
  .record(z.string().max(40), z.string().max(600))
  .refine((a) => Object.keys(a).length < 90);
export async function save(input: unknown) {
  const account = await session();
  const parsed = schema.safeParse(input);
  if (!account || !parsed.success) return false;
  const { error } = await account.db
    .from("request_drafts")
    .upsert(
      { owner_id: account.user.id, answers: clean(parsed.data) },
      { onConflict: "owner_id" },
    );
  return !error;
}
export async function submit(
  input: unknown,
  id: string,
  website: string,
  linked: boolean,
) {
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!configured || !key)
    return { error: "Enquiries are unavailable until Supabase is configured." };
  const parsed = schema.safeParse(input);
  if (website || !parsed.success || !z.uuid().safeParse(id).success)
    return { error: "Invalid submission." };
  const a = clean(parsed.data);
  const error = problem(a);
  if (error) return { error };
  const account = await session();
  if (linked && !account)
    return { error: "Your session expired. Sign in again before submitting." };
  if (account && account.user.email?.toLowerCase() !== a.email.toLowerCase())
    return { error: "Use your verified account email." };
  const ip = (await headers()).get("x-vercel-forwarded-for") || "local";
  const fingerprint = createHmac("sha256", key).update(ip).digest("hex");
  const db = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, key, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
  const result = await db.rpc("submit_trip", {
    payload: a,
    account: account?.user.id ?? null,
    submission: id,
    fingerprint,
  });
  if (result.error)
    return {
      error:
        result.error.code === "23505"
          ? "This request has already been submitted."
          : "Could not submit. Please retry later.",
    };
  after(() => dispatch(db, String(result.data)));
  return { reference: String(result.data) };
}
