import { createServerClient } from "@supabase/ssr";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
export const configured = !!(
  process.env.NEXT_PUBLIC_SUPABASE_URL &&
  process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY
);
export async function client() {
  const jar = await cookies();
  return createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!,
    {
      cookies: {
        getAll: () => jar.getAll(),
        setAll(values) {
          try {
            for (const { name, value, options } of values)
              jar.set(name, value, {
                ...options,
                httpOnly: true,
                sameSite: "lax",
                secure:
                  process.env.NODE_ENV === "production" &&
                  process.env.NEXT_PUBLIC_SITE_URL?.startsWith("https://"),
              });
          } catch {
            /* Read-only rendering. Refresh is handled by proxy. */
          }
        },
      },
    },
  );
}
export async function session() {
  if (!configured) return null;
  const db = await client();
  const {
    data: { user },
  } = await db.auth.getUser();
  if (!user?.email_confirmed_at) return null;
  return { db, user };
}
export async function requireAccount(staff = false) {
  const account = await session();
  if (!account) redirect("/login");
  const { db, user } = account;
  const { data } = await db
    .from("user_roles")
    .select("role")
    .eq("user_id", user.id)
    .single();
  const admin = ["admin", "super_admin"].includes(data?.role);
  if (staff) {
    if (!admin) redirect("/dashboard");
    const { data: level } = await db.auth.mfa.getAuthenticatorAssuranceLevel();
    if (level?.currentLevel !== "aal2") redirect("/verify");
  }
  return { ...account, admin };
}
