begin;
create schema if not exists private;
create function private.touch() returns trigger language plpgsql set search_path='' as $$
begin new.updated_at=now(); return new; end $$;
create table public.profiles (
  id uuid primary key references auth.users on delete cascade,
  display_name text,
  timezone text default 'Asia/Kolkata',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create trigger touch before update on public.profiles for each row execute function private.touch();
alter table public.profiles enable row level security;
revoke all on public.profiles from anon, authenticated;
grant select on public.profiles to authenticated;
create table public.user_roles (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles unique,
  role text check(role in ('customer','admin','super_admin')) not null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create trigger touch before update on public.user_roles for each row execute function private.touch();
alter table public.user_roles enable row level security;
revoke all on public.user_roles from anon, authenticated;
grant select on public.user_roles to authenticated;
create index on public.user_roles(user_id);
create table public.travel_requests (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid references profiles,
  reference text unique not null default ('W-'||upper(replace(gen_random_uuid()::text,'-',''))),
  submission_id uuid unique not null,
  status text not null default 'New' check(status in ('New','Contacted','Under Review','Planning','Proposal Sent','Modification Requested','Proposal Accepted','Payment Pending','Advance Received','Bookings Confirmed','Destination Revealed','In Progress','Completed','Cancelled','Rejected')),
  contact jsonb not null,
  departure date not null,
  return_date date not null check(return_date>=departure),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create trigger touch before update on public.travel_requests for each row execute function private.touch();
alter table public.travel_requests enable row level security;
revoke all on public.travel_requests from anon, authenticated;
grant select on public.travel_requests to authenticated;
create index on public.travel_requests(owner_id);
create table public.travel_request_preferences (
  id uuid primary key default gen_random_uuid(),
  request_id uuid not null references public.travel_requests unique,
  answers jsonb not null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create trigger touch before update on public.travel_request_preferences for each row execute function private.touch();
alter table public.travel_request_preferences enable row level security;
revoke all on public.travel_request_preferences from anon, authenticated;
grant select on public.travel_request_preferences to authenticated;
create index on public.travel_request_preferences(request_id);
create table public.travel_request_travellers (
  id uuid primary key default gen_random_uuid(),
  request_id uuid not null references public.travel_requests,
  adults int not null check(adults>0),
  children int not null check(children>=0),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create trigger touch before update on public.travel_request_travellers for each row execute function private.touch();
alter table public.travel_request_travellers enable row level security;
revoke all on public.travel_request_travellers from anon, authenticated;
grant select on public.travel_request_travellers to authenticated;
create index on public.travel_request_travellers(request_id);
create table public.travel_request_status_history (
  id uuid primary key default gen_random_uuid(),
  request_id uuid not null references public.travel_requests,
  actor uuid references profiles,
  status text not null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create trigger touch before update on public.travel_request_status_history for each row execute function private.touch();
alter table public.travel_request_status_history enable row level security;
revoke all on public.travel_request_status_history from anon, authenticated;
grant select on public.travel_request_status_history to authenticated;
create index on public.travel_request_status_history(request_id);
create index on public.travel_request_status_history(actor);
create table public.travel_buddy_profiles (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null references public.profiles,
  request_id uuid not null references public.travel_requests unique,
  age int check(age>=18) not null,
  preferences jsonb not null,
  verified boolean default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create trigger touch before update on public.travel_buddy_profiles for each row execute function private.touch();
alter table public.travel_buddy_profiles enable row level security;
revoke all on public.travel_buddy_profiles from anon, authenticated;
grant select on public.travel_buddy_profiles to authenticated;
create index on public.travel_buddy_profiles(owner_id);
create index on public.travel_buddy_profiles(request_id);
create table public.travel_buddy_matches (
  id uuid primary key default gen_random_uuid(),
  first_id uuid not null references public.travel_buddy_profiles,
  second_id uuid not null references public.travel_buddy_profiles,
  check(first_id<>second_id),
  score numeric check(score between 0 and 100),
  breakdown jsonb,
  override_reason text,
  status text default 'pending',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create trigger touch before update on public.travel_buddy_matches for each row execute function private.touch();
alter table public.travel_buddy_matches enable row level security;
revoke all on public.travel_buddy_matches from anon, authenticated;
grant select on public.travel_buddy_matches to authenticated;
create index on public.travel_buddy_matches(first_id);
create index on public.travel_buddy_matches(second_id);
create table public.travel_buddy_match_approvals (
  id uuid primary key default gen_random_uuid(),
  match_id uuid not null references public.travel_buddy_matches,
  owner_id uuid not null references public.profiles,
  approved boolean,
  share_contact boolean default false,
  unique(match_id,owner_id),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create trigger touch before update on public.travel_buddy_match_approvals for each row execute function private.touch();
alter table public.travel_buddy_match_approvals enable row level security;
revoke all on public.travel_buddy_match_approvals from anon, authenticated;
grant select on public.travel_buddy_match_approvals to authenticated;
create index on public.travel_buddy_match_approvals(match_id);
create index on public.travel_buddy_match_approvals(owner_id);
create table public.user_blocks (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null references public.profiles,
  blocked_id uuid not null references public.profiles,
  unique(owner_id,blocked_id),check(owner_id<>blocked_id),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create trigger touch before update on public.user_blocks for each row execute function private.touch();
alter table public.user_blocks enable row level security;
revoke all on public.user_blocks from anon, authenticated;
grant select on public.user_blocks to authenticated;
create index on public.user_blocks(owner_id);
create index on public.user_blocks(blocked_id);
create table public.safety_reports (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null references public.profiles,
  match_id uuid not null references public.travel_buddy_matches,
  report text not null,
  reviewed_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create trigger touch before update on public.safety_reports for each row execute function private.touch();
alter table public.safety_reports enable row level security;
revoke all on public.safety_reports from anon, authenticated;
grant select on public.safety_reports to authenticated;
create index on public.safety_reports(owner_id);
create index on public.safety_reports(match_id);
create table public.destinations (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  country text not null,
  city text,
  region text,
  details jsonb,
  active boolean default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create trigger touch before update on public.destinations for each row execute function private.touch();
alter table public.destinations enable row level security;
revoke all on public.destinations from anon, authenticated;
grant select on public.destinations to authenticated;
create table public.vendors (
  id uuid primary key default gen_random_uuid(),
  destination_id uuid not null references public.destinations,
  name text not null,
  category text not null,
  details jsonb,
  verified boolean default false,
  active boolean default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create trigger touch before update on public.vendors for each row execute function private.touch();
alter table public.vendors enable row level security;
revoke all on public.vendors from anon, authenticated;
grant select on public.vendors to authenticated;
create index on public.vendors(destination_id);
create table public.itineraries (
  id uuid primary key default gen_random_uuid(),
  request_id uuid not null references public.travel_requests,
  destination_id uuid not null references public.destinations,
  internal_notes text,
  template boolean default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create trigger touch before update on public.itineraries for each row execute function private.touch();
alter table public.itineraries enable row level security;
revoke all on public.itineraries from anon, authenticated;
grant select on public.itineraries to authenticated;
create index on public.itineraries(request_id);
create index on public.itineraries(destination_id);
create table public.itinerary_days (
  id uuid primary key default gen_random_uuid(),
  itinerary_id uuid not null references public.itineraries,
  position int not null,
  description text,
  unique(itinerary_id,position),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create trigger touch before update on public.itinerary_days for each row execute function private.touch();
alter table public.itinerary_days enable row level security;
revoke all on public.itinerary_days from anon, authenticated;
grant select on public.itinerary_days to authenticated;
create index on public.itinerary_days(itinerary_id);
create table public.itinerary_activities (
  id uuid primary key default gen_random_uuid(),
  day_id uuid not null references public.itinerary_days,
  vendor_id uuid references vendors,
  position int not null,
  details jsonb not null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create trigger touch before update on public.itinerary_activities for each row execute function private.touch();
alter table public.itinerary_activities enable row level security;
revoke all on public.itinerary_activities from anon, authenticated;
grant select on public.itinerary_activities to authenticated;
create index on public.itinerary_activities(day_id);
create index on public.itinerary_activities(vendor_id);
create table public.itinerary_cost_items (
  id uuid primary key default gen_random_uuid(),
  itinerary_id uuid not null references public.itineraries,
  category text not null,
  amount_paise bigint not null check(amount_paise>=0),
  per_person boolean default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create trigger touch before update on public.itinerary_cost_items for each row execute function private.touch();
alter table public.itinerary_cost_items enable row level security;
revoke all on public.itinerary_cost_items from anon, authenticated;
grant select on public.itinerary_cost_items to authenticated;
create index on public.itinerary_cost_items(itinerary_id);
create table public.proposals (
  id uuid primary key default gen_random_uuid(),
  request_id uuid not null references public.travel_requests,
  itinerary_id uuid not null references public.itineraries,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create trigger touch before update on public.proposals for each row execute function private.touch();
alter table public.proposals enable row level security;
revoke all on public.proposals from anon, authenticated;
grant select on public.proposals to authenticated;
create index on public.proposals(request_id);
create index on public.proposals(itinerary_id);
create table public.proposal_versions (
  id uuid primary key default gen_random_uuid(),
  proposal_id uuid not null references public.proposals,
  version int not null,
  summary jsonb not null,
  total_paise bigint not null check(total_paise>0),
  advance_paise bigint not null check(advance_paise between 0 and total_paise),
  expires_at timestamptz not null,
  sent_at timestamptz,
  unique(proposal_id,version),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create trigger touch before update on public.proposal_versions for each row execute function private.touch();
alter table public.proposal_versions enable row level security;
revoke all on public.proposal_versions from anon, authenticated;
grant select on public.proposal_versions to authenticated;
create index on public.proposal_versions(proposal_id);
create table public.proposal_responses (
  id uuid primary key default gen_random_uuid(),
  version_id uuid not null references public.proposal_versions,
  owner_id uuid not null references public.profiles,
  decision text check(decision in ('accept','reject','revise','question')),
  message text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create trigger touch before update on public.proposal_responses for each row execute function private.touch();
alter table public.proposal_responses enable row level security;
revoke all on public.proposal_responses from anon, authenticated;
grant select on public.proposal_responses to authenticated;
create index on public.proposal_responses(version_id);
create index on public.proposal_responses(owner_id);
create table public.bookings (
  id uuid primary key default gen_random_uuid(),
  version_id uuid not null references public.proposal_versions unique,
  request_id uuid not null references public.travel_requests,
  confirmed_at timestamptz,
  confirmed_by uuid references profiles,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create trigger touch before update on public.bookings for each row execute function private.touch();
alter table public.bookings enable row level security;
revoke all on public.bookings from anon, authenticated;
grant select on public.bookings to authenticated;
create index on public.bookings(version_id);
create index on public.bookings(request_id);
create index on public.bookings(confirmed_by);
create table public.booking_items (
  id uuid primary key default gen_random_uuid(),
  booking_id uuid not null references public.bookings,
  vendor_id uuid not null references public.vendors,
  reference text,
  cost_paise bigint check(cost_paise>=0),
  details jsonb,
  confirmed_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create trigger touch before update on public.booking_items for each row execute function private.touch();
alter table public.booking_items enable row level security;
revoke all on public.booking_items from anon, authenticated;
grant select on public.booking_items to authenticated;
create index on public.booking_items(booking_id);
create index on public.booking_items(vendor_id);
create table public.payments (
  id uuid primary key default gen_random_uuid(),
  version_id uuid not null references public.proposal_versions,
  order_ref text unique not null,
  payment_ref text unique,
  amount_paise bigint not null check(amount_paise>0),
  status text default 'pending' check(status in ('pending','captured','failed','refunded')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create trigger touch before update on public.payments for each row execute function private.touch();
alter table public.payments enable row level security;
revoke all on public.payments from anon, authenticated;
grant select on public.payments to authenticated;
create index on public.payments(version_id);
create table public.payment_events (
  id uuid primary key default gen_random_uuid(),
  payment_id uuid not null references public.payments,
  event_ref text unique not null,
  event_type text not null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create trigger touch before update on public.payment_events for each row execute function private.touch();
alter table public.payment_events enable row level security;
revoke all on public.payment_events from anon, authenticated;
grant select on public.payment_events to authenticated;
create index on public.payment_events(payment_id);
create table public.refunds (
  id uuid primary key default gen_random_uuid(),
  payment_id uuid not null references public.payments,
  amount_paise bigint not null check(amount_paise>0),
  provider_ref text unique,
  status text default 'requested',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create trigger touch before update on public.refunds for each row execute function private.touch();
alter table public.refunds enable row level security;
revoke all on public.refunds from anon, authenticated;
grant select on public.refunds to authenticated;
create index on public.refunds(payment_id);
create table public.trip_reveals (
  id uuid primary key default gen_random_uuid(),
  booking_id uuid not null references public.bookings unique,
  reveal_at timestamptz not null,
  customer_itinerary jsonb not null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create trigger touch before update on public.trip_reveals for each row execute function private.touch();
alter table public.trip_reveals enable row level security;
revoke all on public.trip_reveals from anon, authenticated;
grant select on public.trip_reveals to authenticated;
create index on public.trip_reveals(booking_id);
create table public.trip_clues (
  id uuid primary key default gen_random_uuid(),
  booking_id uuid not null references public.bookings,
  available_at timestamptz not null,
  clue text not null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create trigger touch before update on public.trip_clues for each row execute function private.touch();
alter table public.trip_clues enable row level security;
revoke all on public.trip_clues from anon, authenticated;
grant select on public.trip_clues to authenticated;
create index on public.trip_clues(booking_id);
create table public.travel_documents (
  id uuid primary key default gen_random_uuid(),
  booking_id uuid not null references public.bookings,
  object_path text unique not null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create trigger touch before update on public.travel_documents for each row execute function private.touch();
alter table public.travel_documents enable row level security;
revoke all on public.travel_documents from anon, authenticated;
grant select on public.travel_documents to authenticated;
create index on public.travel_documents(booking_id);
create table public.notifications (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null references public.profiles,
  message text not null,
  read_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create trigger touch before update on public.notifications for each row execute function private.touch();
alter table public.notifications enable row level security;
revoke all on public.notifications from anon, authenticated;
grant select on public.notifications to authenticated;
create index on public.notifications(owner_id);
create table public.notification_outbox (
  id uuid primary key default gen_random_uuid(),
  request_id uuid references travel_requests,
  template text not null,
  sent_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create trigger touch before update on public.notification_outbox for each row execute function private.touch();
alter table public.notification_outbox enable row level security;
revoke all on public.notification_outbox from anon, authenticated;
grant select on public.notification_outbox to authenticated;
create index on public.notification_outbox(request_id);
create table public.testimonials (
  id uuid primary key default gen_random_uuid(),
  booking_id uuid not null references public.bookings unique,
  body text not null,
  published boolean default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create trigger touch before update on public.testimonials for each row execute function private.touch();
alter table public.testimonials enable row level security;
revoke all on public.testimonials from anon, authenticated;
grant select on public.testimonials to authenticated;
create index on public.testimonials(booking_id);
create table public.travel_stories (
  id uuid primary key default gen_random_uuid(),
  slug text unique not null,
  title text not null,
  body text not null,
  published boolean default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create trigger touch before update on public.travel_stories for each row execute function private.touch();
alter table public.travel_stories enable row level security;
revoke all on public.travel_stories from anon, authenticated;
grant select on public.travel_stories to authenticated;
create table public.cms_pages (
  id uuid primary key default gen_random_uuid(),
  slug text unique not null,
  title text not null,
  published boolean default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create trigger touch before update on public.cms_pages for each row execute function private.touch();
alter table public.cms_pages enable row level security;
revoke all on public.cms_pages from anon, authenticated;
grant select on public.cms_pages to authenticated;
create table public.cms_sections (
  id uuid primary key default gen_random_uuid(),
  page_id uuid not null references public.cms_pages,
  content jsonb not null,
  position int not null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create trigger touch before update on public.cms_sections for each row execute function private.touch();
alter table public.cms_sections enable row level security;
revoke all on public.cms_sections from anon, authenticated;
grant select on public.cms_sections to authenticated;
create index on public.cms_sections(page_id);
create table public.faqs (
  id uuid primary key default gen_random_uuid(),
  question text not null,
  answer text not null,
  published boolean default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create trigger touch before update on public.faqs for each row execute function private.touch();
alter table public.faqs enable row level security;
revoke all on public.faqs from anon, authenticated;
grant select on public.faqs to authenticated;
create table public.contact_enquiries (
  id uuid primary key default gen_random_uuid(),
  email text not null,
  message text not null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create trigger touch before update on public.contact_enquiries for each row execute function private.touch();
alter table public.contact_enquiries enable row level security;
revoke all on public.contact_enquiries from anon, authenticated;
grant select on public.contact_enquiries to authenticated;
create table public.support_tickets (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null references public.profiles,
  subject text not null,
  closed_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create trigger touch before update on public.support_tickets for each row execute function private.touch();
alter table public.support_tickets enable row level security;
revoke all on public.support_tickets from anon, authenticated;
grant select on public.support_tickets to authenticated;
create index on public.support_tickets(owner_id);
create table public.support_messages (
  id uuid primary key default gen_random_uuid(),
  ticket_id uuid not null references public.support_tickets,
  actor uuid not null references public.profiles,
  body text not null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create trigger touch before update on public.support_messages for each row execute function private.touch();
alter table public.support_messages enable row level security;
revoke all on public.support_messages from anon, authenticated;
grant select on public.support_messages to authenticated;
create index on public.support_messages(ticket_id);
create index on public.support_messages(actor);
create table public.admin_notes (
  id uuid primary key default gen_random_uuid(),
  request_id uuid not null references public.travel_requests,
  actor uuid not null references public.profiles,
  body text not null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create trigger touch before update on public.admin_notes for each row execute function private.touch();
alter table public.admin_notes enable row level security;
revoke all on public.admin_notes from anon, authenticated;
grant select on public.admin_notes to authenticated;
create index on public.admin_notes(request_id);
create index on public.admin_notes(actor);
create table public.consent_records (
  id uuid primary key default gen_random_uuid(),
  request_id uuid not null references public.travel_requests,
  policy_version text not null,
  whatsapp boolean not null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create trigger touch before update on public.consent_records for each row execute function private.touch();
alter table public.consent_records enable row level security;
revoke all on public.consent_records from anon, authenticated;
grant select on public.consent_records to authenticated;
create index on public.consent_records(request_id);
create table public.audit_logs (
  id uuid primary key default gen_random_uuid(),
  actor uuid references profiles,
  action text not null,
  record_id uuid,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create trigger touch before update on public.audit_logs for each row execute function private.touch();
alter table public.audit_logs enable row level security;
revoke all on public.audit_logs from anon, authenticated;
grant select on public.audit_logs to authenticated;
create index on public.audit_logs(actor);
create table public.application_settings (
  id uuid primary key default gen_random_uuid(),
  key text unique not null,
  value jsonb not null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create trigger touch before update on public.application_settings for each row execute function private.touch();
alter table public.application_settings enable row level security;
revoke all on public.application_settings from anon, authenticated;
grant select on public.application_settings to authenticated;
create table public.request_drafts (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null references public.profiles unique,
  answers jsonb not null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create trigger touch before update on public.request_drafts for each row execute function private.touch();
alter table public.request_drafts enable row level security;
revoke all on public.request_drafts from anon, authenticated;
grant select on public.request_drafts to authenticated;
create index on public.request_drafts(owner_id);
create index on travel_requests(status,created_at desc);
create function private.bootstrap() returns trigger language plpgsql security definer set search_path='' as $$
begin
 insert into public.profiles(id) values(new.id);
 insert into public.user_roles(user_id,role) values(new.id,'customer');
 return new;
end $$;
create trigger bootstrap after insert on auth.users for each row execute function private.bootstrap();
insert into profiles(id) select id from auth.users on conflict do nothing;
insert into user_roles(user_id,role) select id,'customer' from profiles on conflict do nothing;
create function private.staff(elevated boolean default false) returns boolean language sql stable security definer set search_path='' as $$
 select exists(select from public.user_roles where user_id=auth.uid() and (role='super_admin' or (not elevated and role='admin'))) and coalesce(auth.jwt()->>'aal','')='aal2'
$$;
revoke all on function private.staff(boolean) from public;
grant usage on schema private to authenticated;
grant execute on function private.staff(boolean) to authenticated;
create policy staff on profiles for select to authenticated using ((select private.staff()));
create policy staff on user_roles for select to authenticated using ((select private.staff(true)));
create policy staff on travel_requests for select to authenticated using ((select private.staff()));
create policy staff on travel_request_preferences for select to authenticated using ((select private.staff()));
create policy staff on travel_request_travellers for select to authenticated using ((select private.staff()));
create policy staff on travel_request_status_history for select to authenticated using ((select private.staff()));
create policy staff on travel_buddy_profiles for select to authenticated using ((select private.staff()));
create policy staff on travel_buddy_matches for select to authenticated using ((select private.staff()));
create policy staff on travel_buddy_match_approvals for select to authenticated using ((select private.staff()));
create policy staff on user_blocks for select to authenticated using ((select private.staff()));
create policy staff on safety_reports for select to authenticated using ((select private.staff()));
create policy staff on destinations for select to authenticated using ((select private.staff()));
create policy staff on vendors for select to authenticated using ((select private.staff()));
create policy staff on itineraries for select to authenticated using ((select private.staff()));
create policy staff on itinerary_days for select to authenticated using ((select private.staff()));
create policy staff on itinerary_activities for select to authenticated using ((select private.staff()));
create policy staff on itinerary_cost_items for select to authenticated using ((select private.staff()));
create policy staff on proposals for select to authenticated using ((select private.staff()));
create policy staff on proposal_versions for select to authenticated using ((select private.staff()));
create policy staff on proposal_responses for select to authenticated using ((select private.staff()));
create policy staff on bookings for select to authenticated using ((select private.staff()));
create policy staff on booking_items for select to authenticated using ((select private.staff()));
create policy staff on payments for select to authenticated using ((select private.staff()));
create policy staff on payment_events for select to authenticated using ((select private.staff()));
create policy staff on refunds for select to authenticated using ((select private.staff()));
create policy staff on trip_reveals for select to authenticated using ((select private.staff()));
create policy staff on trip_clues for select to authenticated using ((select private.staff()));
create policy staff on travel_documents for select to authenticated using ((select private.staff()));
create policy staff on notifications for select to authenticated using ((select private.staff()));
create policy staff on notification_outbox for select to authenticated using ((select private.staff()));
create policy staff on testimonials for select to authenticated using ((select private.staff()));
create policy staff on travel_stories for select to authenticated using ((select private.staff()));
create policy staff on cms_pages for select to authenticated using ((select private.staff()));
create policy staff on cms_sections for select to authenticated using ((select private.staff()));
create policy staff on faqs for select to authenticated using ((select private.staff()));
create policy staff on contact_enquiries for select to authenticated using ((select private.staff()));
create policy staff on support_tickets for select to authenticated using ((select private.staff()));
create policy staff on support_messages for select to authenticated using ((select private.staff()));
create policy staff on admin_notes for select to authenticated using ((select private.staff()));
create policy staff on consent_records for select to authenticated using ((select private.staff()));
create policy staff on audit_logs for select to authenticated using ((select private.staff(true)));
create policy staff on application_settings for select to authenticated using ((select private.staff(true)));
create policy own on profiles for select to authenticated using(id=auth.uid());
create policy own on user_roles for select to authenticated using(user_id=auth.uid());
create policy own on travel_requests for select to authenticated using(owner_id=auth.uid());
create policy own on notifications for select to authenticated using(owner_id=auth.uid());
create policy own on support_tickets for select to authenticated using(owner_id=auth.uid());
create policy own on user_blocks for select to authenticated using(owner_id=auth.uid());
create policy own on travel_buddy_profiles for select to authenticated using(owner_id=auth.uid());
create policy own on travel_buddy_match_approvals for select to authenticated using(owner_id=auth.uid());
create policy own on proposal_responses for select to authenticated using(owner_id=auth.uid());
create policy own on travel_request_preferences for select to authenticated using(exists(select from travel_requests r where r.id=request_id and r.owner_id=auth.uid()));
create policy own on travel_request_travellers for select to authenticated using(exists(select from travel_requests r where r.id=request_id and r.owner_id=auth.uid()));
create policy own on travel_request_status_history for select to authenticated using(exists(select from travel_requests r where r.id=request_id and r.owner_id=auth.uid()));
create policy own on bookings for select to authenticated using(exists(select from travel_requests r where r.id=request_id and r.owner_id=auth.uid()));
create policy own on consent_records for select to authenticated using(exists(select from travel_requests r where r.id=request_id and r.owner_id=auth.uid()));
create policy unlocked on trip_reveals for select to authenticated using(reveal_at<=now() and exists(select from bookings b where b.id=booking_id and b.confirmed_at<=now()));
create policy available on trip_clues for select to authenticated using(available_at<=now() and exists(select from bookings b where b.id=booking_id and b.confirmed_at<=now()));
grant insert,update,delete on request_drafts to authenticated;
create policy own on request_drafts to authenticated using(owner_id=auth.uid()) with check(owner_id=auth.uid());
grant select on faqs,travel_stories,cms_pages to anon;
create policy published on faqs for select to anon,authenticated using(published);
create policy published on travel_stories for select to anon,authenticated using(published);
create policy published on cms_pages for select to anon,authenticated using(published);
insert into storage.buckets(id,name,public,file_size_limit,allowed_mime_types) values ('trip-documents','trip-documents',false,5242880,array['application/pdf','image/jpeg','image/png']);
commit;
