-- Career Mode scores: the leaderboard and the Career Mode tab on the stats page.
-- Run once in the Supabase SQL editor. All or nothing, and safe to run again.
-- The last query prints a checklist; every row should say "in place".
--
-- One row per finished career, sent by career-scores.js for signed-in players.
-- The original Career Mode's tables (career_saves, career_seasons) are not touched.
--
-- The site has no real login session, so the database cannot prove who sent a score.
-- It refuses impossible numbers, but not a believable fake. seed and path are kept,
-- hidden from the public, so any score can be checked with replay() in career-engine.js.

begin;

create table if not exists quick_careers (
  id          bigint generated always as identity primary key,
  created_at  timestamptz not null default now(),
  user_id     uuid not null references users(id) on delete cascade,

  -- What replay() needs to play the career again
  v           int   not null check (v between 10 and 999),
  seed        text  not null check (char_length(seed) between 1 and 40),
  path        jsonb not null check (jsonb_typeof(path) = 'array' and char_length(path::text) < 4000),
  daily       date,
  name        text  not null check (char_length(name) between 1 and 18),
  type        text  not null check (char_length(type) <= 20),
  role        text  not null check (role in ('bat', 'bowl')),
  league      text  not null check (char_length(league) <= 40),

  score       int  not null check (score between 0 and 60000),
  ending_id   text not null check (char_length(ending_id) <= 30),
  ending      text not null check (char_length(ending) <= 60),
  seasons     int  not null check (seasons between 1 and 30),
  level       int  not null check (level between 1 and 4),   -- 1 club, 2 county 2nds, 3 county, 4 England
  franchises  int  not null default 0 check (franchises between 0 and 30),
  peak        int  not null check (peak between 0 and 99),
  runs        int  not null default 0 check (runs between 0 and 60000),
  wickets     int  not null default 0 check (wickets between 0 and 4000),
  hs          int  not null default 0 check (hs between 0 and 500),
  hundreds    int  not null default 0 check (hundreds between 0 and 300),
  bb          int  not null default 0 check (bb between 0 and 10),
  bbr         int  not null default 0 check (bbr between 0 and 500),
  fifers      int  not null default 0 check (fifers between 0 and 300),
  tests       int  not null default 0 check (tests between 0 and 300),
  t20s        int  not null default 0 check (t20s between 0 and 500),
  trophies    int  not null default 0 check (trophies between 0 and 100),
  awards      int  not null default 0 check (awards between 0 and 200),
  ballons     int  not null default 0 check (ballons between 0 and 30),

  unique (user_id, seed),   -- the same career only counts once
  unique (user_id, daily)   -- one go at today's career
);
create index if not exists quick_careers_score on quick_careers (score desc);
create index if not exists quick_careers_daily on quick_careers (daily) where daily is not null;

-- Read and add only. seed and path can be added but not read, so nobody can copy
-- the choices behind a top score, and created_at can only be set by the database.
alter table quick_careers enable row level security;
drop policy if exists "Read quick_careers" on quick_careers;
drop policy if exists "Add quick_careers" on quick_careers;
create policy "Read quick_careers" on quick_careers for select using (true);
create policy "Add quick_careers" on quick_careers for insert with check (true);
revoke all on quick_careers from anon, authenticated;
grant select (id, created_at, user_id, daily, name, type, role, score, ending_id, ending, seasons, level, franchises, peak,
              runs, wickets, hs, hundreds, bb, bbr, fifers, tests, t20s, trophies, awards, ballons)
  on quick_careers to anon, authenticated;
grant insert (user_id, v, seed, path, daily, name, type, role, league, score, ending_id, ending, seasons, level, franchises, peak,
              runs, wickets, hs, hundreds, bb, bbr, fifers, tests, t20s, trophies, awards, ballons)
  on quick_careers to anon, authenticated;

-- Each player's best career, highest score first. since = only careers finished after then,
-- day = only that day's daily career, me = also return this player if outside the top 100.
create or replace function quick_career_leaderboard(since timestamptz default null, day date default null, me uuid default null)
returns table (rank bigint, user_id uuid, username text, score int, ending text, seasons int,
               role text, runs int, wickets int, tests int, created_at timestamptz)
language sql stable security invoker as $$
  with best as (
    select distinct on (q.user_id) q.user_id, q.score, q.ending, q.seasons, q.role, q.runs, q.wickets, q.tests, q.created_at
    from quick_careers q
    where (since is null or q.created_at >= since) and (day is null or q.daily = day)
    order by q.user_id, q.score desc, q.created_at
  ), ranked as (
    select row_number() over (order by b.score desc, b.created_at) as rnk, b.* from best b
  )
  select r.rnk, r.user_id, u.username, r.score, r.ending, r.seasons, r.role, r.runs, r.wickets, r.tests, r.created_at
  from ranked r left join users_public u on u.id = r.user_id
  where r.rnk <= 100 or r.user_id = me
  order by r.rnk;
$$;
grant execute on function quick_career_leaderboard(timestamptz, date, uuid) to anon, authenticated;

commit;

notify pgrst, 'reload schema';

-- ── Checklist ────────────────────────────────────────────────────────────
select 'Career scores table' as item, case when to_regclass('public.quick_careers') is not null then 'in place' else 'CHECK' end as status
union all
select 'Read and add only', case when (select count(*) from pg_policies where schemaname = 'public' and tablename = 'quick_careers') = 2
  and not has_table_privilege('anon', 'public.quick_careers', 'DELETE') and not has_table_privilege('anon', 'public.quick_careers', 'UPDATE') then 'in place' else 'CHECK' end
union all
select 'Choices behind a score are hidden', case when not has_column_privilege('anon', 'public.quick_careers', 'path', 'SELECT') then 'in place' else 'CHECK' end
union all
select 'Leaderboard function', case when exists (select 1 from pg_proc where proname = 'quick_career_leaderboard') then 'in place' else 'CHECK' end;
