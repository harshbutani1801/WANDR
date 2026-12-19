begin;
create function public.claim_trip(ref text) returns boolean language plpgsql security definer set search_path='' as $$
declare req uuid;
begin
 update public.travel_requests r set owner_id=auth.uid()
 where r.reference=ref and r.owner_id is null and exists (
 select from auth.users u where u.id=auth.uid() and u.email_confirmed_at is not null
 and lower(u.email)=lower(r.contact->>'email')) returning r.id into req;
 if req is null then return false; end if;
 insert into public.audit_logs(actor,record_id,action) values(auth.uid(),req,'claim');
 return true;
end $$;
create function public.review_trip(req uuid, stage text, note text) returns void language plpgsql security definer set search_path='' as $$
declare old_stage text; customer uuid;
begin
 if private.staff() is not true then raise exception 'access denied'; end if;
 select status,owner_id into strict old_stage,customer from public.travel_requests where id=req for update;
 if (old_stage,stage) not in (('New','Contacted'),('New','Under Review'),('Contacted','Under Review'),('Under Review','Planning')) then raise exception 'invalid transition'; end if;
 update public.travel_requests set status=stage where id=req;
 if length(trim(note))>0 then
 insert into public.admin_notes(request_id,actor,body) values(req,auth.uid(),left(note,2000));
 end if;
 insert into public.travel_request_status_history(request_id,actor,status) values(req,auth.uid(),stage);
 insert into public.audit_logs(actor,record_id,action) values(auth.uid(),req,'status '||stage);
 if customer is not null then insert into public.notifications(owner_id,message) values(customer,'Your request is now '||stage); end if;
end $$;
revoke all on function public.claim_trip(text),public.review_trip(uuid,text,text) from public,anon;
grant execute on function public.claim_trip(text),public.review_trip(uuid,text,text) to authenticated;
alter table public.notification_outbox add column provider_id text unique;
commit;
