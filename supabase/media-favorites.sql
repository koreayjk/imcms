-- 즐겨찾기(★) 사진 — Supabase SQL 에디터에서 실행, 다시 실행해도 된다 (media-auto-delete.sql 다음)
--   * 저장 파일 화면에서 사진에 ★ 를 하면 이 매체의 "즐겨찾기"에 담기고, 기사 쓰기의 사진 칸에서 바로 불러 쓴다
--   * 매체 구성원 모두가 같은 즐겨찾기를 본다. 켜기·끄기: 편집장 이상은 모든 사진, 기자는 자기가 올린 사진만
--   * 즐겨찾기한 사진은 "쓰는 중"으로 보아 자동 삭제·"쓰지 않는 파일" 지우기에서 지켜진다 (media_unused 에 반영)

create table if not exists public.media_favorites (
  outlet_id uuid not null references public.outlets(id) on delete cascade,
  name text not null,
  created_by uuid default auth.uid(),
  created_at timestamptz not null default now(),
  primary key (outlet_id, name)
);
alter table public.media_favorites enable row level security;
drop policy if exists "media_favorites_select" on public.media_favorites;
create policy "media_favorites_select" on public.media_favorites for select to authenticated
  using (coalesce(public.is_super(), false) or exists (select 1 from public.outlet_members m where m.profile_id = auth.uid() and m.outlet_id = media_favorites.outlet_id));

create or replace function public.toggle_media_favorite(o uuid, p_name text, p_on boolean) returns boolean
language plpgsql security definer set search_path = public, storage as $$
declare
  r text;
  eplus boolean;
  sup boolean := coalesce(public.is_super(), false);
  own uuid;
begin
  if not sup then
    select m.role into r from public.outlet_members m where m.profile_id = auth.uid() and m.outlet_id = o;
    if r is null then raise exception '이 매체의 파일은 즐겨찾기할 수 없습니다.'; end if;
  end if;
  eplus := sup or r in ('editor', 'admin');
  if p_name is null or p_name not like o::text || '/%' or p_name like '%..%' then raise exception '파일을 확인해 주세요.'; end if;
  if p_on then
    select so.owner into own from storage.objects so where so.bucket_id = 'media' and so.name = p_name;
    if not found then raise exception '사진을 찾을 수 없습니다.'; end if;
    if not eplus and own is distinct from auth.uid() then raise exception '내가 올린 사진만 즐겨찾기할 수 있습니다.'; end if;
    insert into public.media_favorites (outlet_id, name) values (o, p_name) on conflict do nothing;
  else
    -- 기자는 자기가 즐겨찾기한 사진만 풀 수 있다 (편집장 이상은 모두)
    if not eplus and exists (select 1 from public.media_favorites f where f.outlet_id = o and f.name = p_name and f.created_by is distinct from auth.uid()) then
      raise exception '내가 즐겨찾기한 사진만 풀 수 있습니다.';
    end if;
    delete from public.media_favorites where outlet_id = o and name = p_name;
  end if;
  return p_on;
end $$;
revoke all on function public.toggle_media_favorite(uuid, text, boolean) from public, anon;
grant execute on function public.toggle_media_favorite(uuid, text, boolean) to authenticated;

-- 저장 파일의 "즐겨찾기만" 보기: 이 매체의 즐겨찾기 사진 목록 (구성원 모두 볼 수 있다)
create or replace function public.outlet_favorite_files(o uuid, p_owner uuid default null, p_limit integer default 40, p_offset integer default 0)
returns table (bucket_name text, file_name text, file_size bigint, uploaded_at timestamptz, owner_id uuid, owner_name text, in_use boolean, total bigint)
language plpgsql stable security definer set search_path = public, storage as $$
#variable_conflict use_column
begin
  if not (coalesce(public.is_super(), false) or exists (select 1 from public.outlet_members m where m.profile_id = auth.uid() and m.outlet_id = o)) then
    raise exception '이 매체의 파일은 볼 수 없습니다.';
  end if;
  return query
    select so.bucket_id::text, so.name::text, coalesce((so.metadata->>'size')::bigint, 0), so.created_at, so.owner, pr.full_name::text, true, count(*) over ()
    from public.media_favorites f
    join storage.objects so on so.bucket_id = 'media' and so.name = f.name
    left join public.profiles pr on pr.id = so.owner
    where f.outlet_id = o and (p_owner is null or so.owner = p_owner)
    order by f.created_at desc
    limit least(greatest(coalesce(p_limit, 40), 1), 100) offset greatest(coalesce(p_offset, 0), 0);
end $$;
revoke all on function public.outlet_favorite_files(uuid, uuid, integer, integer) from public, anon;
grant execute on function public.outlet_favorite_files(uuid, uuid, integer, integer) to authenticated;

-- media_unused 에 즐겨찾기를 "쓰는 곳"으로 추가: media-auto-delete.sql 의 media_unused 정의 마지막 union 에
--   union all select f.name from public.media_favorites f where f.outlet_id = o
-- 가 들어간 것이 현재 정의다 (media-auto-delete.sql 에도 반영해 두었다)
