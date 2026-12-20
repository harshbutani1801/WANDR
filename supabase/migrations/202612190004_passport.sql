begin;
-- Expose only the schedule before release. No itinerary, storage path or booking ID.
create function public.my_reveal_schedule()
returns table(reference text, reveal_at timestamptz, released boolean)
language sql stable security definer set search_path='' as $$
 select r.reference,t.reveal_at,t.reveal_at<=now()
 from public.travel_requests r join public.bookings b on b.request_id=r.id
 join public.trip_reveals t on t.booking_id=b.id
 where r.owner_id=auth.uid() and b.confirmed_at<=now()
 and r.status not in ('Cancelled','Rejected')
$$;
revoke all on function public.my_reveal_schedule() from public, anon;
grant execute on function public.my_reveal_schedule() to authenticated;
commit;
