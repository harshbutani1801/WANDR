begin;
create function public.submit_trip(payload jsonb, account uuid, submission uuid, fingerprint text) returns text
language plpgsql set search_path='' as $$
declare req uuid; ref text; staff_id uuid;
begin
perform pg_advisory_xact_lock(hashtext(fingerprint));
if (select count(*) from public.audit_logs where action='intake:'||fingerprint and created_at>now()-interval '1 hour')>=5 then
raise exception 'rate limited'; end if;
insert into public.travel_requests(owner_id,submission_id,contact,departure,return_date)
values(account,submission,jsonb_build_object('name',payload->>'name','email',payload->>'email','phone',payload->>'phone','channel',payload->>'channel'),(payload->>'start')::date,(payload->>'end')::date)
returning id,reference into req,ref;
insert into public.travel_request_preferences(request_id,answers) values(req,payload-array['name','email','phone','whatsapp','consent']);
insert into public.travel_request_travellers(request_id,adults,children) values(req,(payload->>'adults')::int,(payload->>'children')::int);
insert into public.travel_request_status_history(request_id,actor,status) values(req,account,'New');
insert into public.consent_records(request_id,policy_version,whatsapp) values(req,'draft-1',payload->>'whatsapp'='yes');
insert into public.notifications(owner_id,message) select user_id,'New enquiry '||ref from public.user_roles where role in ('admin','super_admin');
insert into public.notification_outbox(request_id,template) values(req,'acknowledgement'),(req,'new_enquiry');
insert into public.audit_logs(actor,record_id,action) values(account,req,'intake:'||fingerprint);
delete from public.request_drafts where owner_id=account;
return ref;
end $$;
revoke all on function public.submit_trip(jsonb,uuid,uuid,text) from public,anon,authenticated;
grant execute on function public.submit_trip(jsonb,uuid,uuid,text) to service_role;
create index on audit_logs(action,created_at);
commit;
