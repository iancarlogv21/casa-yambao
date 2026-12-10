-- ─────────────────────────────────────────────────────────────
--  Casa Yambao booking system
--  Paano gamitin: Supabase dashboard → SQL Editor → i-paste lahat → Run
-- ─────────────────────────────────────────────────────────────

-- Mga booking ng customer
create table if not exists public.bookings (
  id            uuid primary key default gen_random_uuid(),
  stay_date     date not null,
  package       text not null check (package in ('day', 'night', '22h')),
  guests        int  not null check (guests between 1 and 200),
  name          text not null check (char_length(name) between 2 and 80),
  phone         text not null check (char_length(phone) between 7 and 20),
  notes         text check (char_length(notes) <= 500),
  total         int  not null,
  downpayment   int  not null,
  proof_path    text not null default '',            -- hindi na ginagamit (bayad ay sa Messenger)
  status        text not null default 'pending'
                check (status in ('pending', 'approved', 'declined', 'expired')),
  created_at    timestamptz not null default now(),
  expires_at    timestamptz not null default now() + interval '24 hours',
  decided_at    timestamptz
);

-- Isang group lang kada araw: bawal ang dalawang pending/approved sa iisang petsa
create unique index if not exists bookings_one_per_day
  on public.bookings (stay_date)
  where status in ('pending', 'approved');

create index if not exists bookings_status_idx on public.bookings (status, stay_date);

-- Mga araw na sinara ng may-ari (hal. nag-book sa Messenger o sa tawag)
create table if not exists public.blocked_dates (
  stay_date  date primary key,
  note       text,
  created_at timestamptz not null default now()
);

-- Server lang (service role) ang may access. Walang direktang access ang publiko.
alter table public.bookings      enable row level security;
alter table public.blocked_dates enable row level security;

-- Gagawa ng booking nang ligtas: inaalis muna ang expired na hold, tapos
-- sinisigurong hindi naka-block o kinuha na ang petsa.
create or replace function public.request_booking(
  p_stay_date date, p_package text, p_guests int, p_name text, p_phone text,
  p_notes text, p_total int, p_downpayment int, p_proof_path text
) returns uuid
language plpgsql
security definer
set search_path = public
as $$
declare
  new_id uuid;
begin
  update bookings
     set status = 'expired'
   where stay_date = p_stay_date and status = 'pending' and expires_at < now();

  if exists (select 1 from blocked_dates where stay_date = p_stay_date) then
    raise exception 'DATE_TAKEN';
  end if;

  insert into bookings (stay_date, package, guests, name, phone, notes, total, downpayment, proof_path)
  values (p_stay_date, p_package, p_guests, p_name, p_phone, p_notes, p_total, p_downpayment, p_proof_path)
  returning id into new_id;

  return new_id;
exception
  when unique_violation then
    raise exception 'DATE_TAKEN';
end;
$$;

revoke all on function public.request_booking from public, anon, authenticated;

-- Permiso para sa server key (service role). Sa mga bagong Supabase project,
-- hindi na ito awtomatikong binibigay.
grant usage on schema public to service_role;
grant select, insert, update, delete on public.bookings, public.blocked_dates to service_role;
grant execute on function public.request_booking to service_role;
