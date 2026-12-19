import { requireAccount } from "@/lib/auth";
import { redirect } from "next/navigation";
import Factor from "./factor";
export default async function Verify({
  searchParams,
}: {
  searchParams: Promise<{ error?: string }>;
}) {
  const { db, admin } = await requireAccount();
  if (!admin) redirect("/dashboard");
  const factors = await db.auth.mfa.listFactors();
  return (
    <main className="panel">
      <h1>Staff verification</h1>
      {(await searchParams).error && (
        <p role="alert">
          Invalid code. Retry with the current code or repeat setup.
        </p>
      )}
      <Factor id={factors.data?.totp[0]?.id} />
    </main>
  );
}
