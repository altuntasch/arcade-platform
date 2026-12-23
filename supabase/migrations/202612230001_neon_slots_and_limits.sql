-- Neon Slots joins the league.
alter table public.runs drop constraint if exists runs_game_id_check;
alter table public.runs add constraint runs_game_id_check check(game_id in('kurye-rush','depo-blok','nebula-escape','neon-slots'));

create or replace view public.neon_leaderboard with(security_invoker=false) as
select row_number() over(order by max(r.score) desc,p.nickname asc)::integer rank,p.nickname,max(r.score)::bigint score
from public.profiles p join public.runs r on r.user_id=p.id and r.game_id='neon-slots' group by p.id,p.nickname;
grant select on public.neon_leaderboard to anon,authenticated;

-- The season starts at midnight in Istanbul, whatever the database time zone is.
create or replace view public.season_leaderboard with(security_invoker=false) as
select row_number() over(order by sum(x.amount) desc,p.nickname asc)::integer rank,p.nickname,sum(x.amount)::bigint xp
from public.profiles p join public.xp_ledger x on x.user_id=p.id
  and x.created_at>=date_trunc('month',now() at time zone 'Europe/Istanbul') at time zone 'Europe/Istanbul'
group by p.id,p.nickname;

-- Sign-up limits: 5 accounts per address per hour, 200 accounts per day in total.
create table if not exists public.signup_attempts(
  id uuid primary key default gen_random_uuid(),
  ip_hash text not null,
  created_at timestamptz not null default now()
);
create index if not exists signup_attempts_created_idx on public.signup_attempts(created_at desc);
alter table public.signup_attempts enable row level security;
revoke all on public.signup_attempts from public,anon,authenticated;
grant select,insert,update,delete on public.signup_attempts to service_role;

create or replace function public.claim_signup_slot(p_ip_hash text) returns boolean
language plpgsql security definer set search_path='' as $$
begin
  perform pg_advisory_xact_lock(hashtextextended('arcade_signup',0));
  delete from public.signup_attempts where created_at<now()-interval '1 day';
  if (select count(*) from public.signup_attempts)>=200 then return false; end if;
  if (select count(*) from public.signup_attempts where ip_hash=p_ip_hash and created_at>now()-interval '1 hour')>=5 then return false; end if;
  insert into public.signup_attempts(ip_hash) values(p_ip_hash);
  return true;
end;
$$;
revoke all on function public.claim_signup_slot(text) from public,anon,authenticated;
grant execute on function public.claim_signup_slot(text) to service_role;

-- One player can add at most 200 new runs per day. Repeats of a saved run insert nothing and never count.
create or replace function public.limit_arcade_runs() returns trigger
language plpgsql security definer set search_path='' as $$
begin
  if (select count(*) from public.runs where user_id=new.user_id and created_at>now()-interval '1 day')>200 then
    raise exception 'run_rate_limited';
  end if;
  return null;
end;
$$;
revoke all on function public.limit_arcade_runs() from public,anon,authenticated;
drop trigger if exists limit_arcade_runs_after_insert on public.runs;
create trigger limit_arcade_runs_after_insert after insert on public.runs
for each row execute function public.limit_arcade_runs();
