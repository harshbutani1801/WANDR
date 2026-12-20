import { test, expect } from "vitest";
import { PGlite } from "@electric-sql/pglite";
import { readFileSync } from "node:fs";
test("migration, ownership, privilege boundaries and timed unlock", async () => {
  const db = new PGlite();
  await db.exec(`create role anon; create role authenticated; create schema auth; create schema storage;
create table storage.buckets(id text,name text,public boolean,file_size_limit int,allowed_mime_types text[]);
create table auth.users(id uuid primary key);
create function auth.uid() returns uuid language sql as $$select current_setting('test.uid')::uuid$$;
create function auth.jwt() returns jsonb language sql as $$select jsonb_build_object('aal',current_setting('test.aal'))$$;
grant usage on schema auth to authenticated;`);
  await db.exec(
    readFileSync("supabase/migrations/202612190001_foundation.sql", "utf8"),
  );
  await db.exec(
    readFileSync("supabase/migrations/202612190004_passport.sql", "utf8"),
  );
  const schedule = async () =>
    (await db.query("select released from my_reveal_schedule()")).rows;
  const [a, b, c] = [1, 2, 3].map(
    (i) => `00000000-0000-4000-8000-00000000000${i}`,
  );
  await db.exec(`insert into auth.users values ('${a}'),('${b}'),('${c}');
update user_roles set role='admin' where user_id='${c}';
insert into travel_requests(id,owner_id,submission_id,contact,departure,return_date) values ('${a}','${a}',gen_random_uuid(),'{}',current_date,current_date);
insert into destinations(id,name,country) values ('${a}','Secret','India');
insert into itineraries(id,request_id,destination_id) values ('${a}','${a}','${a}');
insert into proposals(id,request_id,itinerary_id) values ('${a}','${a}','${a}');
insert into proposal_versions(id,proposal_id,version,summary,total_paise,advance_paise,expires_at) values ('${a}','${a}',1,'{}',100,50,now());
insert into bookings(id,request_id,version_id,confirmed_at) values ('${a}','${a}','${a}',now());
insert into trip_reveals(booking_id,reveal_at,customer_itinerary) values ('${a}',now()+interval '1 day','{}');
set role authenticated; set test.uid='${a}'; set test.aal='aal1';`);
  async function visible(table: string, n: number) {
    expect((await db.query("select * from " + table)).rows, table).toHaveLength(
      n,
    );
  }
  await visible("travel_requests", 1);
  await visible("destinations", 0);
  await visible("trip_reveals", 0);
  expect(await schedule()).toEqual([{ released: false }]);
  await expect(db.exec("update user_roles set role='admin'")).rejects.toThrow(
    /permission denied/,
  );
  await db.exec(
    "reset role; update trip_reveals set reveal_at=now(); set role authenticated;",
  );
  await visible("trip_reveals", 1);
  expect(await schedule()).toEqual([{ released: true }]);
  await db.exec(`set test.uid='${b}'`);
  expect(await schedule()).toEqual([]);
  await visible("trip_reveals", 0);
  await visible("travel_requests", 0);
  await db.exec(`set test.uid='${c}'`);
  await visible("travel_requests", 0);
  await db.exec("set test.aal='aal2'");
  await visible("travel_requests", 1);
  await visible("application_settings", 0);
  await db.close();
}, 30000);
