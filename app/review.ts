"use server";
import { requireAccount } from "@/lib/auth";
import { redirect } from "next/navigation";
import { z } from "zod";
export async function claim(form: FormData) {
  const { db } = await requireAccount();
  const ref = z
    .string()
    .trim()
    .toUpperCase()
    .regex(/^W-[A-F0-9]{32}$/)
    .safeParse(form.get("reference"));
  if (!ref.success) redirect("/dashboard?claim=failed");
  const { data } = await db.rpc("claim_trip", { ref: ref.data });
  redirect(data ? "/dashboard?claim=ok" : "/dashboard?claim=failed");
}
export async function review(form: FormData) {
  const { db } = await requireAccount(true);
  const input = z
    .object({
      req: z.uuid(),
      stage: z.enum(["Contacted", "Under Review", "Planning"]),
      note: z.string().max(2000),
    })
    .safeParse(Object.fromEntries(form));
  if (!input.success) redirect("/admin?failed=1");
  const { error } = await db.rpc("review_trip", input.data);
  redirect(error ? "/admin?failed=1" : "/admin?updated=1");
}
