-- 기사 삭제 기록 (2026-12-07): articles 에서 행이 지워질 때마다 제목·상태·작성 경로·지운 사람을 남긴다.
--   origin: auto(자동 작성) / ai(AI 메모가 있는 AI 기사) / manual(그 외 직접 작성)
--   조회 예) select origin, count(*) from article_deletions where outlet_id = '<매체 id>' and deleted_at >= '2026-12-08' group by 1;
--   RLS 만 켜 두고 정책은 없다 (서비스 키·SQL 편집기에서만 읽는다)
create table if not exists public.article_deletions (
  id uuid primary key default gen_random_uuid(),
  article_id uuid not null,
  outlet_id uuid,
  title text,
  status text,
  origin text not null check (origin in ('auto','ai','manual')),
  byline text,
  author_id uuid,
  press_release_id uuid,
  article_created_at timestamptz,
  deleted_at timestamptz not null default now(),
  deleted_by uuid
);
create index if not exists article_deletions_outlet_idx on public.article_deletions (outlet_id, deleted_at desc);
alter table public.article_deletions enable row level security;

create or replace function public.log_article_deletion() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  insert into public.article_deletions (article_id, outlet_id, title, status, origin, byline, author_id, press_release_id, article_created_at, deleted_by)
  values (old.id, old.outlet_id, old.title, old.status,
          case when old.auto_generated then 'auto' when old.ai_notes is not null then 'ai' else 'manual' end,
          old.byline, old.author_id, old.press_release_id, old.created_at, auth.uid());
  return old;
end $$;

drop trigger if exists articles_log_deletion on public.articles;
create trigger articles_log_deletion before delete on public.articles
for each row execute function public.log_article_deletion();
