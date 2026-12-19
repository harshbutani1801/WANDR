"use server";
import { redirect } from "next/navigation";
import { z } from "zod";
import { client, configured, requireAccount } from "@/lib/auth";
export async function authenticate(form: FormData) {
  const mode = z
    .enum(["login", "register", "forgot-password", "reset"])
    .parse(form.get("mode"));
  const email = z.email().max(254).safeParse(form.get("email"));
  const password = z.string().min(12).max(128).safeParse(form.get("password"));
  if (
    !configured ||
    !email.success ||
    (!password.success && mode !== "forgot-password")
  )
    redirect("/" + mode + "?error=1");
  const db = await client();
  if (mode === "forgot-password") {
    await db.auth.resetPasswordForEmail(email.data);
    redirect("/reset");
  }
  if (!password.success) redirect("/login");
  if (mode === "reset") {
    const token = z
      .string()
      .regex(/^\d{6,10}$/)
      .safeParse(form.get("token"));
    if (!token.success) redirect("/reset?error=1");
    const result = await db.auth.verifyOtp({
      type: "recovery",
      email: email.data,
      token: token.data,
    });
    if (
      result.error ||
      (await db.auth.updateUser({ password: password.data })).error
    )
      redirect("/reset?error=1");
  } else {
    const credentials = { email: email.data, password: password.data };
    const result =
      mode === "register"
        ? await db.auth.signUp(credentials)
        : await db.auth.signInWithPassword(credentials);
    if (result.error) redirect("/" + mode + "?error=1");
    if (!result.data.session) redirect("/login?sent=1");
  }
  redirect("/dashboard");
}
export async function logout() {
  const db = await client();
  await db.auth.signOut({ scope: "local" });
  redirect("/");
}
export async function verify(form: FormData) {
  const { db, admin } = await requireAccount();
  if (!admin) redirect("/dashboard");
  const code = z
    .string()
    .regex(/^\d{6}$/)
    .safeParse(form.get("code"));
  const factorId = z.uuid().safeParse(form.get("factor"));
  if (
    !code.success ||
    !factorId.success ||
    (
      await db.auth.mfa.challengeAndVerify({
        factorId: factorId.data,
        code: code.data,
      })
    ).error
  )
    redirect("/verify?error=1");
  redirect("/admin");
}
export async function enroll() {
  const { db, admin } = await requireAccount();
  if (!admin) redirect("/dashboard");
  const factors = await db.auth.mfa.listFactors();
  if (factors.error || factors.data.totp.length) redirect("/verify");
  for (const factor of factors.data.all.filter(
    (f) => f.status === "unverified" && f.factor_type === "totp",
  ))
    await db.auth.mfa.unenroll({ factorId: factor.id });
  const result = await db.auth.mfa.enroll({ factorType: "totp" });
  if (result.error) return null;
  return { secret: result.data.totp.secret, id: result.data.id };
}
