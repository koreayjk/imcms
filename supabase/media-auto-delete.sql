-- 쓰지 않는 사진 자동 삭제 + 저장 파일 화면의 "쓰지 않는 파일" 빠른 판정 (Supabase SQL 에디터에서 실행, 다시 실행해도 된다)
--   media-manager.sql 다음에 실행한다. 아래에서 file_in_use / outlet_files / outlet_file_status 를 새 방식으로 바꾼다.
--
--   * 매체마다 켜고 끈다 (기본 꺼짐). 켜면 "올린 지 7일이 지났고 어디서도 쓰지 않는 사진"만 매일 지운다 (영상은 대상이 아님)
--   * "쓰는 곳": 기사 본문·대표 사진·번역본·수정 이력·광고 배너·매체 설정(로고)·홈 편집·보도자료·보도자료 첨부
--   * 예전 file_in_use 는 파일마다 모든 기사를 훑어 큰 매체(파일 수백~천 개)에서 목록이 시간 초과로 열리지 않았다.
--     media_unused 는 한 번에 "쓰는 주소"를 뽑아 비교해서 0.5초 안에 끝난다 (예전 방식과 같은 결과인지 표본으로 확인함)
--   * 파일까지 지우려면 저장소 API로 지워야 한다. /api/cron/media-cleanup 이 열쇠(press_cron_secret)를 헤더에 담아 부르고,
--     저장소 정책(media_auto_delete_*)은 DB가 방금 "지워도 된다"고 적어 둔 파일(private.media_delete_ok)만 허락한다

-- 1) 매체별 설정 (기본 꺼짐)
alter table public.outlets add column if not exists media_auto_delete boolean not null default false;

-- 2) 예전 방식(파일 하나씩 확인). 다른 곳에서 부를 수 있어 남겨 두되 쓰는 곳을 보강한다
create or replace function public.file_in_use(n text) returns boolean
language plpgsql stable security definer set search_path = public as $$
begin
  if to_regclass('public.articles') is not null and exists (
    select 1 from public.articles a where position(n in coalesce(a.body, '')) > 0 or position(n in coalesce(a.thumbnail_url, '')) > 0) then
    return true;
  end if;
  if to_regclass('public.article_revisions') is not null and exists (
    select 1 from public.article_revisions r where position(n in coalesce(r.body, '')) > 0) then
    return true;
  end if;
  if to_regclass('public.article_translations') is not null and exists (
    select 1 from public.article_translations t where position(n in coalesce(t.body, '')) > 0) then
    return true;
  end if;
  if to_regclass('public.ad_banners') is not null and exists (
    select 1 from public.ad_banners b where position(n in coalesce(b.image_url, '')) > 0 or position(n in coalesce(b.mobile_image_url, '')) > 0) then
    return true;
  end if;
  if to_regclass('public.outlets') is not null and exists (
    select 1 from public.outlets o where position(n in coalesce(o.site::text, '')) > 0) then
    return true;
  end if;
  if to_regclass('public.home_layouts') is not null and exists (
    select 1 from public.home_layouts h where position(n in coalesce(h.layout::text, '')) > 0) then
    return true;
  end if;
  if to_regclass('public.press_attachments') is not null and exists (
    select 1 from public.press_attachments p where position(n in coalesce(p.copied_url, '')) > 0) then
    return true;
  end if;
  if to_regclass('public.press_releases') is not null and exists (
    select 1 from public.press_releases p where position(n in coalesce(p.image_url, '')) > 0 or position(n in coalesce(p.body_html, '')) > 0) then
    return true;
  end if;
  return false;
end $$;
revoke all on function public.file_in_use(text) from public, anon, authenticated;

-- 3) 이 매체 파일 중 어디서도 쓰지 않는 것 (한 번에 판정). 앱에서 직접 부르지 못하고 아래 함수들만 부른다
create or replace function public.media_unused(o uuid, p_bucket text default 'media', p_names text[] default null)
returns table (name text)
language plpgsql stable security definer set search_path = public, storage as $$
#variable_conflict use_column
declare
  pre text := o::text || '/';
  uid text := o::text;
begin
  return query
  with src as (
    select a.body as t from public.articles a where position(uid in coalesce(a.body, '')) > 0
    union all select a.thumbnail_url from public.articles a where position(uid in coalesce(a.thumbnail_url, '')) > 0
    union all select r.body from public.article_revisions r where position(uid in coalesce(r.body, '')) > 0
    union all select x.body from public.article_translations x where position(uid in coalesce(x.body, '')) > 0
    union all select b.image_url from public.ad_banners b where position(uid in coalesce(b.image_url, '')) > 0
    union all select b.mobile_image_url from public.ad_banners b where position(uid in coalesce(b.mobile_image_url, '')) > 0
    union all select s.site::text from public.outlets s where position(uid in coalesce(s.site::text, '')) > 0
    union all select h.layout::text from public.home_layouts h where position(uid in coalesce(h.layout::text, '')) > 0
    union all select p.copied_url from public.press_attachments p where position(uid in coalesce(p.copied_url, '')) > 0
    union all select p.image_url from public.press_releases p where position(uid in coalesce(p.image_url, '')) > 0
    union all select p.body_html from public.press_releases p where position(uid in coalesce(p.body_html, '')) > 0
    union all select f.name from public.media_favorites f where f.outlet_id = o   -- 즐겨찾기(media-favorites.sql)는 지키는 사진
  ), refs as (
    select distinct rtrim(m[1], '._/-') as tok
    from src, lateral regexp_matches(replace(replace(src.t, '%2F', '/'), '%2f', '/'),
      '[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}/[A-Za-z0-9._/-]+', 'g') as m
    where m[1] like pre || '%'
  )
  select so.name::text
  from storage.objects so
  where so.bucket_id = p_bucket and so.name like pre || '%'
    and (p_names is null or so.name = any(p_names))
    and not exists (select 1 from refs where refs.tok = so.name);
end $$;
revoke all on function public.media_unused(uuid, text, text[]) from public, anon, authenticated;

-- 4) 파일 목록: 편집장 이상은 매체 전체(올린 사람으로 거를 수 있음), 기자는 자기가 올린 것만
create or replace function public.outlet_files(
  o uuid, p_kind text default 'photo', p_owner uuid default null, p_unused boolean default false,
  p_limit integer default 40, p_offset integer default 0)
returns table (bucket_name text, file_name text, file_size bigint, uploaded_at timestamptz, owner_id uuid, owner_name text, in_use boolean, total bigint)
language plpgsql stable security definer set search_path = public, storage as $$
#variable_conflict use_column
declare
  sup boolean := coalesce(public.is_super(), false);
  r text;
  eplus boolean;
  b text := case when p_kind = 'video' then 'videos' else 'media' end;
  own uuid := p_owner;
  lim integer := least(greatest(coalesce(p_limit, 40), 1), 100);
begin
  if not sup then
    select m.role into r from outlet_members m where m.profile_id = auth.uid() and m.outlet_id = o;
    if r is null then raise exception '이 매체의 파일은 볼 수 없습니다.'; end if;
  end if;
  eplus := sup or r in ('editor', 'admin');
  if not eplus then own := auth.uid(); end if;

  if p_unused then
    return query
      with un as (
        select so.bucket_id::text as bk, so.name::text as nm, coalesce((so.metadata->>'size')::bigint, 0) as sz, so.created_at as ca, so.owner as ow
        from storage.objects so
        where so.bucket_id = b and so.name like o::text || '/%' and (own is null or so.owner = own)
          and so.name in (select u.name from public.media_unused(o, b, null) u)
      )
      select un.bk, un.nm, un.sz, un.ca, un.ow, pr.full_name::text, false, count(*) over ()
      from un left join public.profiles pr on pr.id = un.ow
      order by un.ca desc limit lim offset greatest(coalesce(p_offset, 0), 0);
  else
    return query
      with pg as (
        select so.bucket_id::text as bk, so.name::text as nm, coalesce((so.metadata->>'size')::bigint, 0) as sz, so.created_at as ca, so.owner as ow,
               count(*) over () as tt
        from storage.objects so
        where so.bucket_id = b and so.name like o::text || '/%' and (own is null or so.owner = own)
        order by so.created_at desc limit lim offset greatest(coalesce(p_offset, 0), 0)
      ), un as (
        select u.name as nm from public.media_unused(o, b, (select array_agg(pg2.nm) from pg pg2)) u
      )
      select pg.bk, pg.nm, pg.sz, pg.ca, pg.ow, pr.full_name::text, not exists (select 1 from un where un.nm = pg.nm), pg.tt
      from pg left join public.profiles pr on pr.id = pg.ow
      order by pg.ca desc;
  end if;
end $$;
revoke all on function public.outlet_files(uuid, text, uuid, boolean, integer, integer) from public, anon;
grant execute on function public.outlet_files(uuid, text, uuid, boolean, integer, integer) to authenticated;

-- 5) 지우기 전 확인: 이 사람이 지울 수 있는 파일이고 어디서도 안 쓰는지 (지우기 버튼이 부른다)
create or replace function public.outlet_file_status(o uuid, p_names text[])
returns table (file_name text, can_delete boolean, in_use boolean)
language plpgsql stable security definer set search_path = public, storage as $$
#variable_conflict use_column
declare
  sup boolean := coalesce(public.is_super(), false);
  r text;
  eplus boolean;
begin
  if not sup then
    select m.role into r from outlet_members m where m.profile_id = auth.uid() and m.outlet_id = o;
    if r is null then raise exception '이 매체의 파일은 지울 수 없습니다.'; end if;
  end if;
  eplus := sup or r in ('editor', 'admin');
  return query
    with un as (
      select u.name as nm from public.media_unused(o, 'media', p_names) u
      union select u.name from public.media_unused(o, 'videos', p_names) u
    )
    select n.nm, (so.name is not null and (eplus or so.owner = auth.uid())), not exists (select 1 from un where un.nm = n.nm)
    from unnest(p_names) as n(nm)
    left join storage.objects so on so.name = n.nm and so.bucket_id in ('media', 'videos') and so.name like o::text || '/%';
end $$;
revoke all on function public.outlet_file_status(uuid, text[]) from public, anon;
grant execute on function public.outlet_file_status(uuid, text[]) to authenticated;

-- 6) 켜고 끄기: 그 매체의 편집장·발행인, 총관리자만
create table if not exists private.media_delete_ok (name text primary key, ok_until timestamptz not null);

create or replace function public.set_media_auto_delete(o uuid, p_on boolean) returns boolean
language plpgsql security definer set search_path = public as $$
begin
  if not (coalesce(public.is_super(), false) or exists (
    select 1 from public.outlet_members m where m.profile_id = auth.uid() and m.outlet_id = o and m.role in ('editor', 'admin'))) then
    raise exception '이 설정은 편집장 이상만 바꿀 수 있습니다.';
  end if;
  update public.outlets set media_auto_delete = coalesce(p_on, false) where id = o;
  return coalesce(p_on, false);
end $$;
revoke all on function public.set_media_auto_delete(uuid, boolean) from public, anon;
grant execute on function public.set_media_auto_delete(uuid, boolean) to authenticated;

-- 7) 지울 파일 고르기 (예약 작업이 부른다, 열쇠가 맞을 때만): 켠 매체의 7일 지난 쓰이지 않는 사진을 최대 p_limit 개,
--    고른 파일은 10분 동안만 "지워도 됨" 으로 적어 둔다
create or replace function public.media_auto_delete_batch(secret text, p_limit integer default 100)
returns text[]
language plpgsql security definer set search_path = public, storage, private set statement_timeout = '50s' as $$
declare
  rec record;
  names text[] := '{}';
  lim integer := least(greatest(coalesce(p_limit, 100), 1), 200);
begin
  if not public.press_cron_check(secret) then raise exception 'forbidden'; end if;
  for rec in select o.id from public.outlets o where o.media_auto_delete loop
    names := names || array(
      select u.name from public.media_unused(rec.id, 'media', null) u
      join storage.objects so on so.bucket_id = 'media' and so.name = u.name
      where so.created_at < now() - interval '7 days'
      limit greatest(lim - coalesce(array_length(names, 1), 0), 0));
    exit when coalesce(array_length(names, 1), 0) >= lim;
  end loop;
  insert into private.media_delete_ok (name, ok_until)
    select n, now() + interval '10 minutes' from unnest(names) as n
    on conflict (name) do update set ok_until = excluded.ok_until;
  return names;
end $$;
revoke all on function public.media_auto_delete_batch(text, integer) from public;
grant execute on function public.media_auto_delete_batch(text, integer) to anon, authenticated;

-- 8) 저장소 지우기 허락: 열쇠 헤더가 맞고, 방금 "지워도 됨"으로 적힌 파일이며, 켠 매체의 7일 지난 사진일 때만
create or replace function public.media_auto_delete_ok(n text) returns boolean
language plpgsql stable security definer set search_path = public, storage, private as $$
declare k text;
begin
  begin
    k := (current_setting('request.headers', true)::json) ->> 'x-cron-secret';
  exception when others then
    return false;
  end;
  if k is null or not public.press_cron_check(k) then return false; end if;
  return exists (
    select 1 from private.media_delete_ok q
    join storage.objects so on so.bucket_id = 'media' and so.name = q.name
    join public.outlets o on o.id::text = split_part(so.name, '/', 1) and o.media_auto_delete
    where q.name = n and q.ok_until > now() and so.created_at < now() - interval '7 days');
end $$;
revoke all on function public.media_auto_delete_ok(text) from public;
grant execute on function public.media_auto_delete_ok(text) to anon;

drop policy if exists "media_auto_delete_select" on storage.objects;
create policy "media_auto_delete_select" on storage.objects for select to anon
  using (bucket_id = 'media' and public.media_auto_delete_ok(name));
drop policy if exists "media_auto_delete_delete" on storage.objects;
create policy "media_auto_delete_delete" on storage.objects for delete to anon
  using (bucket_id = 'media' and public.media_auto_delete_ok(name));

-- 9) 매일 새벽 4시(한국) 정리: 앱의 /api/cron/media-cleanup 을 깨운다
select cron.schedule(
  'media-auto-delete',
  '0 19 * * *',
  $$
  select net.http_get(
    url := 'https://imcms.vercel.app/api/cron/media-cleanup',
    headers := jsonb_build_object('x-cron-secret', (select value from private.settings where key = 'press_cron_secret')),
    timeout_milliseconds := 60000
  );
  $$
);

-- 확인: select jobname, schedule, active from cron.job where jobname = 'media-auto-delete';
--       select id, name, media_auto_delete from outlets;
