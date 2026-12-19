import type { SupabaseClient } from "@supabase/supabase-js";
import { z } from "zod";
export async function dispatch(db: SupabaseClient, reference: string) {
  const { RESEND_API_KEY, EMAIL_FROM, ADMIN_EMAIL } = process.env;
  if (!RESEND_API_KEY || !EMAIL_FROM) return;
  const { data: req } = await db
    .from("travel_requests")
    .select("id,contact")
    .eq("reference", reference)
    .single();
  if (!req) return;
  const { data: jobs } = await db
    .from("notification_outbox")
    .select("id,template")
    .eq("request_id", req.id)
    .is("provider_id", null)
    .in("template", ["acknowledgement", "new_enquiry"]);
  await Promise.allSettled(
    (jobs || []).map(async (job) => {
      const admin = job.template === "new_enquiry";
      const to = z.email().safeParse(admin ? ADMIN_EMAIL : req.contact.email);
      if (!to.success) return;
      const result = await fetch("https://api.resend.com/emails", {
        method: "POST",
        signal: AbortSignal.timeout(5000),
        headers: {
          Authorization: "Bearer " + RESEND_API_KEY,
          "Content-Type": "application/json",
          "Idempotency-Key": job.id,
        },
        body: JSON.stringify({
          from: EMAIL_FROM,
          to: [to.data],
          subject: admin
            ? "WANDR. New enquiry"
            : "WANDR. Your adventure starts here",
          text: admin
            ? "Sign in to review " + reference
            : "We received your travel enquiry. Save " +
              reference +
              " and use this email address to link your request after verification.",
        }),
      });
      if (!result.ok) return;
      const accepted = z
        .object({ id: z.string() })
        .safeParse(await result.json());
      if (accepted.success)
        await db
          .from("notification_outbox")
          .update({ provider_id: accepted.data.id })
          .eq("id", job.id);
    }),
  );
}
