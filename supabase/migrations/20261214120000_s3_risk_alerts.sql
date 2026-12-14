-- S3: 위험지역 경보(risk_alerts)
-- Supabase SQL Editor에 전체를 붙여 넣고 한 번 실행한다.
-- 중간에 오류가 나면 아무것도 적용되지 않는다.

begin;

create table public.risk_alerts (
  id bigint generated always as identity primary key,
  country_code text not null references public.countries (code),
  -- 경보 단계 문구. 예: 1단계 여행유의
  level text not null,
  region_text text not null,
  source_url text not null,
  -- 확인 기준일. 손으로 넣으면 넣은 시각이 된다.
  fetched_at timestamptz not null default now(),
  -- 화면에서 링크로 쓰므로 웹 주소만 받는다.
  constraint risk_alerts_source_is_web check (source_url ~ '^https?://')
);

create index risk_alerts_country_code_idx on public.risk_alerts (country_code);

alter table public.risk_alerts enable row level security;

-- 로그인한 사람은 읽기만. 쓰기 정책이 없으므로 쓰기는 대시보드에서만 된다.
revoke all on public.risk_alerts from anon, authenticated;
grant select on public.risk_alerts to authenticated;

create policy "risk_alerts_read_signed_in" on public.risk_alerts
  for select to authenticated
  using (true);

commit;
