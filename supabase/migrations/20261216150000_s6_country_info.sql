-- S6: 나라별 정보 (입국 사전 절차). 신고서 시기(S8), 반입 제한(S7)도 이 표를 쓴다.
-- Supabase SQL Editor에 전체를 붙여 넣고 한 번 실행한다.
-- 중간에 오류가 나면 아무것도 적용되지 않는다. 지우는 명령은 없다.

begin;

create table public.country_info (
  id bigint generated always as identity primary key,
  country_code text not null references public.countries (code),
  kind text not null,
  value_text text not null,
  detail_text text,
  stay_days int check (stay_days > 0),
  apply_url text check (apply_url like 'https://%'),
  source_name text not null,
  source_url text not null check (source_url like 'https://%'),
  is_official boolean not null,
  checked_on date not null
);

alter table public.country_info enable row level security;

-- 로그인한 사람은 읽기만. 쓰기는 메이커가 대시보드에서 한다.
revoke all on public.country_info from anon, authenticated;
grant select on public.country_info to authenticated;

create policy "country_info_read_signed_in" on public.country_info
  for select to authenticated
  using (true);

-- 2026-12-16에 공식 페이지 원문을 읽고 넣은 값 (한국 일반여권·관광).
insert into public.country_info
  (country_code, kind, value_text, detail_text, stay_days, apply_url, source_name, source_url, is_official, checked_on)
values
  ('JP', 'entry', '무비자', '단기체재 90일 이내. 사업을 운영하거나 보수를 받는 활동은 제외', 90, null, '주대한민국 일본국대사관', 'https://www.kr.emb-japan.go.jp/itpr_ko/visa_application.html', true, '2026-12-16'),
  ('CN', 'entry', '무비자', '최장 30일. 중국의 일방적 사증 면제 정책으로 2028-12-31까지 (2026-12-02 공지)', 30, null, '주한 중국대사관', 'https://kr.china-embassy.gov.cn/kor/lsfw/lszj/202612/t20261202_12071714.htm', true, '2026-12-16'),
  ('TH', 'entry', '무비자', '한-태 사증면제협정으로 1회 입국 시 90일 (2026-09-09 공지). 육로 국경 입국은 심사관 판단으로 거절될 수 있음', 90, null, '주태국 대한민국 대사관', 'https://overseas.mofa.go.kr/th-ko/brd/m_25795/view.do?seq=1347415&page=1', true, '2026-12-16');

commit;
