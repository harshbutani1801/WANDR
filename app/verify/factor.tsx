"use client";
import { useState } from "react";
import { verify, enroll } from "../actions";
export default function Factor({ id }: { id?: string }) {
  const [setup, set] = useState<{ secret: string; id: string } | null>();
  return id || setup ? (
    <form action={verify}>
      {setup && (
        <p>
          Add this key to your authenticator and keep it private.{" "}
          <code>{setup.secret}</code>
        </p>
      )}
      <input type="hidden" name="factor" value={id || setup?.id} />
      <label>
        Authenticator code
        <input name="code" required inputMode="numeric" pattern="[0-9]{6}" />
      </label>
      <button>Verify</button>
    </form>
  ) : (
    <>
      <button onClick={async () => set(await enroll())}>
        Set up authenticator
      </button>
      {setup === null && <p>Setup failed. Please retry.</p>}
    </>
  );
}
