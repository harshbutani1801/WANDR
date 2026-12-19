import { test, expect } from "vitest";
import { PGlite } from "@electric-sql/pglite";
import { readFileSync } from "node:fs";
import { clean, steps, problem } from "../lib/trip";
test("age and party filters remove stale buddy data", () => {
  const solo = {
    type: "Solo",
    adults: "1",
    children: "0",
    adult: "Yes",
    buddy: "One travel companion",
    age: "20",
  };
  expect(clean(solo).age).toBe("20");
  expect(clean({ ...solo, adult: "No" })).not.toHaveProperty("age");
  expect(clean({ ...solo, type: "Family" })).not.toHaveProperty("buddy");
  expect(problem({ start: "2020-01-01" }, steps(solo)[3])).toContain(
    "valid date",
  );
});
test("guest intake is atomic and blocks duplicate submissions", async () => {
  const db = new PGlite();
  await db.exec(`create role anon;create role authenticated;create role service_role;create schema auth; create schema storage;
create table storage.buckets(id text,name text,public boolean,file_size_limit int,allowed_mime_types text[]);
create table auth.users(id uuid primary key,email text,email_confirmed_at timestamptz);
create function auth.uid() returns uuid language sql as $$select '00000000-0000-4000-8000-000000000003'::uuid$$;
create function auth.jwt() returns jsonb language sql as $$select '{"aal":"aal2"}'::jsonb$$;`);
  for (const file of [
    "202612190001_foundation",
    "202612190002_intake",
    "202612190003_review",
  ])
    await db.exec(readFileSync("supabase/migrations/" + file + ".sql", "utf8"));
  const query = `select submit_trip('{"start":"2030-04-01","end":"2030-04-06","adults":"1","children":"0","whatsapp":""}',null,'00000000-0000-4000-8000-000000000001','test')`;
  await db.exec("set role authenticated");
  await expect(db.exec(query)).rejects.toThrow(/permission denied/);
  await db.exec("reset role");
  await db.exec(query);
  await expect(db.exec(query)).rejects.toThrow(/duplicate key/);
  expect(
    (await db.query("select * from notification_outbox")).rows,
  ).toHaveLength(2);
  expect(
    (await db.query("select * from travel_requests where owner_id is null"))
      .rows,
  ).toHaveLength(1);
  await db.exec(`insert into auth.users values(auth.uid(),'guest@example.org',null);
  update travel_requests set contact='{"email":"guest@example.org"}';`);
  const claim = "select claim_trip(reference) as ok from travel_requests";
  expect((await db.query(claim)).rows).toEqual([{ ok: false }]);
  await db.exec("update auth.users set email_confirmed_at=now()");
  expect((await db.query(claim)).rows).toEqual([{ ok: true }]);
  const review =
    "select review_trip(id,'Under Review','reviewed') from travel_requests";
  await expect(db.exec(review)).rejects.toThrow(/access denied/);
  await db.exec("update user_roles set role='admin'");
  await db.exec(review);
  await expect(db.exec(review)).rejects.toThrow(/invalid transition/);
  await db.close();
}, 30000);
