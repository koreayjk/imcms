-- 편집장이 자기 매체의 회원을 관리한다 (Supabase SQL 에디터에서 실행, outlet-members.sql·account-security.sql 다음)
--
-- 편집장이 할 수 있는 일 (자기가 편집장인 매체만)
--   · 그 매체로 가입 신청한 사람 승인(기자·편집장) / 거절(승인 대기 계정만 삭제)
--   · 이메일로 기자·편집장 초대 / 초대 취소 (이미 가입한 계정은 초대하지 않는다)
--   · 그 매체 회원의 직급을 기자 ↔ 편집장으로 바꾸기 (본인 제외)
--   · 회원 출입 정지·해제 (다른 매체에도 소속된 회원은 제외, 본인 제외)
-- 할 수 없는 일: 발행인·매니저 지정, 계정 삭제, 2단계 인증 초기화, 다른 매체 회원 변경
--
-- 방식: profiles 보기·수정 정책(RLS)은 그대로 두고, 아래 SECURITY DEFINER 함수로만 한다.
-- groups.sql·account-security.sql·outlet-members.sql을 다시 실행했다면 이 파일도 다시 실행한다.

-- 내가 편집장인 매체 (outlet_members 기준, 정지·2단계 인증 미통과 세션은 제외)
--   발행인은 우리 그룹 매체 전체, 총관리자는 모든 매체로 본다 ("편집장 화면으로 보기"에서도 실제 목록이 나오게)
create or replace function public.my_editor_outlets() returns setof uuid
language sql stable security definer set search_path = public as $$
  select o.id from outlets o
  where public.is_super() or (public.is_group_admin() and o.publisher_id is not null and o.publisher_id = public.my_publisher())
  union
  select m.outlet_id from outlet_members m join profiles p on p.id = m.profile_id
  where m.profile_id = auth.uid() and m.role = 'editor' and p.approved is not false
    and not coalesce(p.is_super, false) and public.session_ok();
$$;
revoke all on function public.my_editor_outlets() from public, anon;
grant execute on function public.my_editor_outlets() to authenticated;

-- 편집장이 손댈 수 있는 일반 회원인가 (발행인·매니저·총관리자·본인은 제외)
create or replace function public.editor_member_ok(target uuid) returns boolean
language sql stable security definer set search_path = public as $$
  select target is distinct from auth.uid() and exists (
    select 1 from profiles t where t.id = target
      and not coalesce(t.is_super, false) and not coalesce(t.is_staff, false)
      and t.role <> 'admin' and t.publisher_id is null
  );
$$;
revoke all on function public.editor_member_ok(uuid) from public, anon;
grant execute on function public.editor_member_ok(uuid) to authenticated;

-- 편집장이 쓰는 동안만 profiles 권한·소속 보호를 통과시키는 표시 (함수 안에서만 켜고 바로 끈다)
create or replace function protect_profile_fields()
returns trigger as $$
declare
  me profiles%rowtype;
  mine uuid;
begin
  if auth.uid() is null or public.is_super() then return new; end if;
  if coalesce(current_setting('im.editor_admin', true), '') = '1' then
    -- 편집장 함수가 이미 권한을 확인했다. 총관리자·매니저·발행인 칸은 어떤 경우에도 건드리지 못한다
    if new.is_super is distinct from old.is_super or new.is_staff is distinct from old.is_staff
       or new.publisher_id is distinct from old.publisher_id or new.role = 'admin' then
      raise exception '총관리자·매니저·발행인 지정은 편집장이 할 수 없습니다.';
    end if;
    return new;
  end if;
  if new.is_super is distinct from old.is_super or new.is_staff is distinct from old.is_staff then
    raise exception '총관리자·매니저 지정은 총관리자만 할 수 있습니다.';
  end if;
  if new.role is distinct from old.role or new.outlet_id is distinct from old.outlet_id
     or new.approved is distinct from old.approved or new.publisher_id is distinct from old.publisher_id then
    select * into me from profiles where id = auth.uid();
    mine := me.publisher_id;
    if me.role = 'admin' and mine is not null
       and (new.outlet_id is null or public.outlet_publisher(new.outlet_id) = mine)
       and (new.publisher_id is null or new.publisher_id = mine) then
      return new;
    end if;
    -- 매체 이동: 본인이, 승인·그룹은 그대로 두고, 소속된 매체와 그 매체의 직급으로만
    if new.id = auth.uid() and old.approved is not false
       and new.approved is not distinct from old.approved and new.publisher_id is not distinct from old.publisher_id
       and old.role in ('reporter', 'editor')
       and exists (select 1 from outlet_members m where m.profile_id = new.id and m.outlet_id = new.outlet_id and m.role = new.role::text) then
      return new;
    end if;
    raise exception '권한·소속은 발행인 또는 총관리자만 바꿀 수 있습니다.';
  end if;
  return new;
end;
$$ language plpgsql security definer set search_path = public;

-- 화면용 목록: 내 매체 회원 + 내 매체로 신청한 승인 대기자
create or replace function public.editor_members()
returns table (id uuid, email text, full_name text, outlet_id uuid, outlet_name text, member_role text, status text, in_other_outlets boolean, last_sign_in_at timestamptz, created_at timestamptz)
language sql stable security definer set search_path = public, auth as $$
  select p.id, u.email::text, p.full_name, o.id, o.name, m.role::text,
         case when p.suspended_at is not null then 'suspended' else 'active' end,
         exists (select 1 from outlet_members x where x.profile_id = p.id and x.outlet_id not in (select public.my_editor_outlets())),
         u.last_sign_in_at, p.created_at
  from outlet_members m
  join profiles p on p.id = m.profile_id
  join outlets o on o.id = m.outlet_id
  left join auth.users u on u.id = p.id
  where m.outlet_id in (select public.my_editor_outlets())
    and not coalesce(p.is_super, false) and not coalesce(p.is_staff, false) and p.role <> 'admin' and p.publisher_id is null
  union all
  select p.id, u.email::text, p.full_name, o.id, o.name, 'reporter', 'pending', false, u.last_sign_in_at, p.created_at
  from profiles p
  join outlets o on o.id = p.requested_outlet_id
  left join auth.users u on u.id = p.id
  where o.id in (select public.my_editor_outlets())
    and p.approved = false and p.outlet_id is null and p.publisher_id is null and not coalesce(p.is_super, false);
$$;
revoke all on function public.editor_members() from public, anon;
grant execute on function public.editor_members() to authenticated;

-- 승인 대기 초대 목록
create or replace function public.editor_invitations()
returns table (id uuid, email text, full_name text, role text, outlet_id uuid, outlet_name text, created_at timestamptz)
language sql stable security definer set search_path = public as $$
  select i.id, i.email, i.full_name, i.role::text, i.outlet_id, o.name, i.created_at
  from invitations i join outlets o on o.id = i.outlet_id
  where i.accepted_at is null and i.outlet_id in (select public.my_editor_outlets())
  order by i.created_at desc;
$$;
revoke all on function public.editor_invitations() from public, anon;
grant execute on function public.editor_invitations() to authenticated;

-- 가입 승인: 내 매체로 신청한 승인 대기자를 기자 또는 편집장으로
create or replace function public.editor_approve_user(target uuid, new_role text)
returns void language plpgsql security definer set search_path = public as $$
declare o uuid;
begin
  if new_role not in ('reporter', 'editor') then raise exception '역할은 기자 또는 편집장만 정할 수 있습니다.'; end if;
  select p.requested_outlet_id into o from profiles p
    where p.id = target and p.approved = false and p.outlet_id is null and p.publisher_id is null and not coalesce(p.is_super, false);
  if o is null or o not in (select public.my_editor_outlets()) then raise exception '우리 매체로 신청한 승인 대기자가 아닙니다.'; end if;
  perform set_config('im.editor_admin', '1', true);
  update profiles set approved = true, role = new_role::user_role, outlet_id = o, publisher_id = null where id = target;
  perform set_config('im.editor_admin', '', true);
end $$;
revoke all on function public.editor_approve_user(uuid, text) from public, anon;
grant execute on function public.editor_approve_user(uuid, text) to authenticated;

-- 가입 거절: 내 매체로 신청한 승인 대기 계정만 삭제
create or replace function public.editor_reject_user(target uuid)
returns void language plpgsql security definer set search_path = public, auth as $$
declare o uuid;
begin
  select p.requested_outlet_id into o from profiles p
    where p.id = target and p.approved = false and p.outlet_id is null and p.publisher_id is null and not coalesce(p.is_super, false);
  if target = auth.uid() or o is null or o not in (select public.my_editor_outlets()) then raise exception '우리 매체로 신청한 승인 대기자만 거절할 수 있습니다.'; end if;
  delete from auth.users where id = target;
end $$;
revoke all on function public.editor_reject_user(uuid) from public, anon;
grant execute on function public.editor_reject_user(uuid) to authenticated;

-- 직급 바꾸기: 내 매체 회원을 기자 ↔ 편집장으로
create or replace function public.editor_set_role(target uuid, o uuid, new_role text)
returns void language plpgsql security definer set search_path = public as $$
begin
  if new_role not in ('reporter', 'editor') then raise exception '역할은 기자 또는 편집장만 정할 수 있습니다.'; end if;
  if o not in (select public.my_editor_outlets()) then raise exception '우리 매체가 아닙니다.'; end if;
  if not public.editor_member_ok(target) or not exists (select 1 from outlet_members where profile_id = target and outlet_id = o) then
    raise exception '이 회원의 직급은 바꿀 수 없습니다.';
  end if;
  update outlet_members set role = new_role where profile_id = target and outlet_id = o;
  -- 지금 작업 중인 매체가 이 매체면 프로필 직급도 맞춘다
  perform set_config('im.editor_admin', '1', true);
  update profiles set role = new_role::user_role where id = target and outlet_id = o;
  perform set_config('im.editor_admin', '', true);
end $$;
revoke all on function public.editor_set_role(uuid, uuid, text) from public, anon;
grant execute on function public.editor_set_role(uuid, uuid, text) to authenticated;

-- 출입 정지·해제: 우리 매체에만 소속된 일반 회원
create or replace function public.editor_suspend_user(target uuid, suspend boolean)
returns void language plpgsql security definer set search_path = public as $$
begin
  if not public.editor_member_ok(target)
     or not exists (select 1 from outlet_members where profile_id = target and outlet_id in (select public.my_editor_outlets()))
     or exists (select 1 from outlet_members where profile_id = target and outlet_id not in (select public.my_editor_outlets())) then
    raise exception '우리 매체에만 소속된 기자·편집장만 정지할 수 있습니다. 다른 매체에도 소속된 회원은 발행인에게 요청하세요.';
  end if;
  perform set_config('im.member_admin', '1', true);
  update profiles
    set suspended_at = case when suspend then coalesce(suspended_at, now()) end,
        suspended_by = case when suspend then auth.uid() end
    where id = target;
  perform set_config('im.member_admin', '', true);
end $$;
revoke all on function public.editor_suspend_user(uuid, boolean) from public, anon;
grant execute on function public.editor_suspend_user(uuid, boolean) to authenticated;

-- 초대: 내 매체로 기자·편집장을 이메일 초대 (이미 가입한 계정은 제외 — 가입 신청 승인으로 처리)
create or replace function public.editor_invite(p_email text, p_name text, p_role text, o uuid)
returns void language plpgsql security definer set search_path = public, auth as $$
declare pub uuid; em text := lower(trim(p_email));
begin
  if p_role not in ('reporter', 'editor') then raise exception '역할은 기자 또는 편집장만 정할 수 있습니다.'; end if;
  if o not in (select public.my_editor_outlets()) then raise exception '우리 매체가 아닙니다.'; end if;
  if em !~ '^[^\s@]+@[^\s@]+\.[^\s@]+$' then raise exception '이메일 주소를 확인해 주세요.'; end if;
  if exists (select 1 from auth.users where lower(email) = em) then
    raise exception '이미 가입한 계정입니다. 가입 신청 목록에서 승인하거나, 다른 곳 소속이면 발행인에게 요청하세요.';
  end if;
  select publisher_id into pub from outlets where id = o;
  if pub is null then raise exception '그룹에 속한 매체만 초대할 수 있습니다.'; end if;
  insert into invitations (email, full_name, role, outlet_id, publisher_id, invited_by)
    values (em, nullif(trim(p_name), ''), p_role::user_role, o, pub, auth.uid());
end $$;
revoke all on function public.editor_invite(text, text, text, uuid) from public, anon;
grant execute on function public.editor_invite(text, text, text, uuid) to authenticated;

create or replace function public.editor_cancel_invite(inv uuid)
returns void language plpgsql security definer set search_path = public as $$
begin
  delete from invitations where id = inv and accepted_at is null and outlet_id in (select public.my_editor_outlets());
end $$;
revoke all on function public.editor_cancel_invite(uuid) from public, anon;
grant execute on function public.editor_cancel_invite(uuid) to authenticated;
