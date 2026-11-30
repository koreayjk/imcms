import { redirect } from 'next/navigation'
import { getCmsContext } from '@/lib/cms'
import { getT } from '@/lib/cms-t'
import { formatDateTime } from '@/lib/format'
import { roleLabel, type Profile, type UserRole } from '@/lib/types'
import UserManager, { DormantMembers, InviteForm, type OutletOption } from '@/components/UserManager'
import { isDormant } from '@/lib/device'
import PendingButton from '@/components/cms/PendingButton'
import StaffRow from '@/components/cms/StaffOutlets'
import { EditorInviteForm, EditorInviteList, EditorMemberList, type EditorInvite, type EditorMember } from '@/components/EditorMembers'
import { appointStaff, approveUser, cancelInvite, rejectUser } from './actions'

type AuthInfo = { id: string; email: string; provider: string; last_sign_in_at: string | null }

export default async function UsersPage(props: { searchParams: Promise<{ error?: string }> }) {
  const searchParams = await props.searchParams
  const { supabase, user, isSuper, isGroupAdmin, outletId, trial, profile, viewAs, viewGroupId } = await getCmsContext()
  const { t, lang } = await getT()
  // 편집장: 발행인과 같은 회원 메뉴, 범위는 자기 매체 (DB 함수 editor-members.sql이 범위를 지킨다)
  if (!isGroupAdmin) {
    if (profile?.role !== 'editor') redirect('/articles')
    const [membersRes, invitesRes] = await Promise.all([supabase.rpc('editor_members'), supabase.rpc('editor_invitations')])
    if (membersRes.error) {
      return (
        <div className="mx-auto max-w-[900px] px-4 py-10 md:px-8 md:py-16">
          <p className="rounded-lg border border-draft/40 bg-draft/10 px-5 py-4 text-sm">{lang === 'en' ? <>To manage members as an Editor-in-Chief, run <code>supabase/editor-members.sql</code> in Supabase.</> : <>편집장 회원 관리를 쓰려면 Supabase에서 <code>supabase/editor-members.sql</code>을 실행해 주세요.</>}</p>
        </div>
      )
    }
    // "편집장 화면으로 보기"(총관리자·발행인)에서는 DB가 그룹 전체를 돌려주므로 지금 보는 매체만 남긴다
    const onlyHere = <T extends { outlet_id: string }>(rows: T[]) => (viewAs && outletId ? rows.filter((r) => r.outlet_id === outletId) : rows)
    const members = onlyHere((membersRes.data ?? []) as EditorMember[])
    const invites = onlyHere((invitesRes.data ?? []) as (EditorInvite & { outlet_id: string })[]) as EditorInvite[]
    const myOutlets = Array.from(new Map(members.map((m) => [m.outlet_id, m.outlet_name])), ([id, name]) => ({ id, name }))
    if (outletId && !myOutlets.some((o) => o.id === outletId)) {
      const { data: o } = await supabase.from('outlets').select('id, name').eq('id', outletId).maybeSingle()
      if (o) myOutlets.unshift({ id: o.id as string, name: o.name as string })
    }
    return (
      <div className="mx-auto max-w-[1000px] space-y-8 px-4 py-5 md:px-8 md:py-8">
        <header>
          <h1 className="text-[22px] font-bold tracking-tight">{t('회원 관리', 'Members')}</h1>
          <p className="mt-1 text-[13px] text-muted">{t('우리 매체 가입 신청을 승인하고, 기자를 초대하고, 기자·편집장 역할을 정합니다. 퇴사한 사람은 출입 정지로 바로 막을 수 있고(쓴 기사는 남음), 발행인·다른 매체 회원은 발행인이 관리합니다.', 'Approve sign-up requests for your outlet, invite reporters, and set Reporter or Editor-in-Chief roles. Someone who has left can be blocked right away with Suspend (their stories remain). Publishers and other outlets\' members are managed by the Publisher.')}</p>
        </header>
        {searchParams.error && <p role="alert" className="rounded-lg border border-danger/30 bg-danger/5 px-4 py-3 text-sm text-danger">{searchParams.error}</p>}
        <EditorInviteForm outlets={myOutlets} />
        <EditorInviteList invites={invites} />
        <EditorMemberList members={members} meId={user.id} />
      </div>
    )
  }
  // 체험 그룹장: 다른 체험자의 정보는 보여주지 않고, 이 화면에서 하는 일만 안내한다
  if (trial) {
    return (
      <div className="mx-auto max-w-[860px] px-4 py-6 md:px-8 md:py-10">
        <h1 className="text-[22px] font-extrabold tracking-tight">{t('회원 관리', 'Members')}</h1>
        <div className="mt-5 rounded-lg border border-[#1F3A5F]/25 bg-[#EEF3F9] px-5 py-4 text-[14px] leading-[1.75] text-[#1F3A5F]">
          <p className="font-bold">{t('체험 중에는 회원 관리 화면을 미리 보기만 할 수 있어요.', 'During the trial you can only preview the Members screen.')}</p>
          <p className="mt-1">{t('다른 체험자의 정보를 보호하려고 목록에는 내 계정만 보입니다.', 'To protect other trial users\' information, the list shows only your own account.')}</p>
        </div>
        <ul className="mt-6 grid gap-3 sm:grid-cols-2">
          {[
            [t('가입 승인', 'Sign-up approval'), t('우리 매체로 가입 신청한 기자를 확인하고 승인하거나 거절합니다.', 'Review reporters who applied to join your outlet and approve or decline them.')],
            [t('기자 초대', 'Invite reporters'), t('이메일로 기자를 초대하면 가입과 동시에 우리 매체 소속이 됩니다.', 'Invite a reporter by email and they join your outlet as soon as they sign up.')],
            [t('역할 지정', 'Assign roles'), t('기자 · 편집장을 정하고, 매체마다 다른 역할을 줄 수 있습니다.', 'Choose Reporter or Editor-in-Chief, and give a different role for each outlet.')],
            [t('기자별 AI 한도', 'AI limit per reporter'), t('기자마다 한 달 AI 사용 횟수를 정해 비용을 관리합니다.', 'Set each reporter\'s monthly AI usage to manage costs.')],
          ].map(([title, d]) => (
            <li key={title} className="rounded-lg border border-line bg-white p-4">
              <p className="font-bold">{title}</p>
              <p className="mt-1 text-[13px] leading-[1.7] text-muted">{d}</p>
            </li>
          ))}
        </ul>
        <div className="mt-6 rounded-lg border border-line bg-white px-5 py-4">
          <p className="font-semibold">{profile?.full_name ?? user.email}</p>
          <p className="mt-0.5 break-all text-[12.5px] text-muted">{user.email} · {t('그룹장(체험)', 'Group admin (trial)')}</p>
        </div>
      </div>
    )
  }

  const [{ data: users }, outletsRes, { data: groups }, { data: authUsers, error: authError }, { data: invites }, membersRes] = await Promise.all([
    supabase.from('profiles').select('*').order('created_at'),
    supabase.from('outlets').select('id, name, publisher_id, publisher:publishers(name)').order('created_at'),
    supabase.from('publishers').select('id, name').order('created_at'),
    supabase.rpc('admin_list_users'),
    supabase.from('invitations').select('id, email, full_name, role, created_at, publisher_id, outlet:outlets(name)').is('accepted_at', null).order('created_at', { ascending: false }),
    // 매체별 소속·직급 (outlet-members.sql 전이면 오류 → 예전처럼 매체 하나)
    supabase.from('outlet_members').select('profile_id, outlet_id, role').order('created_at'),
  ])
  // 회원별 2단계 인증 여부 (account-security.sql 전이면 오류 → 출입 정지·초기화 버튼을 숨긴다)
  const mfaRes = await supabase.rpc('admin_member_mfa')
  const mfa = mfaRes.error ? null : Object.fromEntries(((mfaRes.data ?? []) as { id: string; mfa: boolean }[]).map((r) => [r.id, r.mfa]))
  // 회원별 마지막 접속 (login-security.sql 전이면 마지막 로그인 시각으로 대신한다)
  const seenRes = await supabase.rpc('member_last_seen')
  const loginsReady = !seenRes.error
  // 매니저의 담당 매체 (총관리자만, staff-outlets.sql 전이면 오류 → 정하기 버튼을 숨긴다)
  const staffRes = isSuper ? await supabase.from('staff_outlets').select('staff_id, outlet_id') : { data: [], error: null }
  const staffReady = isSuper && !staffRes.error
  const staffOutlets: Record<string, string[]> = {}
  for (const r of (staffRes.data ?? []) as { staff_id: string; outlet_id: string }[]) (staffOutlets[r.staff_id] ??= []).push(r.outlet_id)
  const membershipsReady = !membersRes.error
  const memberships: Record<string, { outletId: string; role: 'reporter' | 'editor' }[]> = {}
  for (const m of (membersRes.data ?? []) as { profile_id: string; outlet_id: string; role: 'reporter' | 'editor' }[]) {
    ;(memberships[m.profile_id] ??= []).push({ outletId: m.outlet_id, role: m.role })
  }
  if (outletsRes.error) {
    return (
      <div className="mx-auto max-w-[900px] px-4 py-10 md:px-8 md:py-16">
        <p className="rounded-lg border border-draft/40 bg-draft/10 px-5 py-4 text-sm">{lang === 'en' ? <>To use group-based member management, run <code>supabase/groups.sql</code> in Supabase.</> : <>그룹별 회원 관리를 쓰려면 Supabase에서 <code>supabase/groups.sql</code>을 실행해 주세요.</>}</p>
      </div>
    )
  }

  const outletRows = (outletsRes.data ?? []) as any[]
  // 보기 모드: 초대·매체 고르기에는 이 매체가 속한 그룹의 매체만
  const outlets: OutletOption[] = outletRows.filter((o) => !viewAs || (!!viewGroupId && o.publisher_id === viewGroupId)).map((o) => ({ id: o.id, name: o.name, group: o.publisher?.name ?? null }))
  const groupName = new Map((groups ?? []).map((g) => [g.id as string, g.name as string]))
  const outletGroup = new Map(outletRows.map((o) => [o.id as string, (o.publisher_id as string | null) ?? null]))
  const info = new Map(((authUsers ?? []) as AuthInfo[]).map((u) => [u.id, u]))
  const lastSeen: Record<string, string | null> | null = loginsReady
    ? Object.fromEntries(((seenRes.data ?? []) as { id: string; last_seen: string | null }[]).map((r) => [r.id, r.last_seen]))
    : authError ? null : Object.fromEntries(Array.from(info, ([id, a]) => [id, a.last_sign_in_at]))

  // 보기 모드: 이 매체가 속한 그룹의 회원·초대만 보인다 (진짜 발행인이 보는 범위)
  const inView = (groupId: string | null) => !viewAs || (!!viewGroupId && groupId === viewGroupId)
  const all = ((users ?? []) as Profile[])
  const invitesShown = ((invites ?? []) as any[]).filter((i) => inView((i.publisher_id as string | null) ?? null))
  const groupIdOf = (u: Profile) => u.publisher_id ?? (u.outlet_id ? outletGroup.get(u.outlet_id) ?? null : null)
  // 승인 대기자는 아직 소속 매체가 없으므로, 신청한 매체의 그룹으로 본다 (보기 모드에서 빠지지 않게)
  const pendingGroupIdOf = (u: Profile) => groupIdOf(u) ?? (u.requested_outlet_id ? outletGroup.get(u.requested_outlet_id) ?? null : null)
  const pending = all.filter((u) => u.approved === false && u.role !== 'admin' && !u.is_super && inView(pendingGroupIdOf(u)))
  const members = all.filter((u) => u.approved !== false || u.role === 'admin' || u.is_super).filter((u) => inView(groupIdOf(u)))
  const groupOf = Object.fromEntries(members.map((u) => [u.id, groupIdOf(u) ? groupName.get(groupIdOf(u)!) ?? null : null]))

  // 총관리자는 그룹별로 나눠 보고, 발행인은 자기 그룹만 본다
  // 매니저는 매체 소속이 아니므로 그룹 회원 표에서 빼고, 아래 매니저 칸에서 담당 매체를 정한다
  const groupMembers = members.filter((u) => !u.is_staff || u.is_super)
  // 1년 이상 접속하지 않은 회원 (총관리자 본인·이미 정지된 회원 제외, 정지할 권한이 있는 사람만)
  const dormant = lastSeen && mfa
    ? groupMembers.filter((u) => u.id !== user.id && !u.is_super && !u.suspended_at && (isSuper || (!u.is_staff && u.role !== 'admin'))
        && isDormant(lastSeen[u.id], u.created_at))
    : []
  const sections = isSuper
    ? [...(groups ?? []).map((g) => ({ key: g.id as string, title: g.name as string, list: groupMembers.filter((u) => groupIdOf(u) === g.id) })),
       { key: 'none', title: t('그룹 없음 (총관리자 등)', 'No group (Super Admin, etc.)'), list: groupMembers.filter((u) => !groupIdOf(u)) }].filter((s) => s.list.length)
    : [{ key: 'mine', title: t('우리 그룹 회원', 'Our group\'s members'), list: groupMembers }]

  return (
    <div className="mx-auto max-w-[1000px] space-y-8 px-4 py-5 md:px-8 md:py-8">
      <header>
        <h1 className="text-[22px] font-bold tracking-tight">{t('회원 관리', 'Members')}</h1>
        <p className="mt-1 text-[13px] text-muted">
          {isSuper ? t('모든 그룹의 회원과 가입 신청을 관리합니다.', 'Manage members and sign-up requests for all groups.') : t('우리 그룹 회원의 역할과 매체를 정하고, 새 기자를 초대합니다.', 'Set the roles and outlets of your group\'s members and invite new reporters.')}
          {lang === 'en' ? (
            <>
              {' '}Reporter = their own stories · Editor-in-Chief = their own outlet · Publisher = all outlets in the group. Reporters and Editors-in-Chief can belong to several outlets in the group and hold a different role at each one.
              {' '}Someone who has left can be blocked right away with <strong>Suspend access</strong> (their stories remain), and a member who lost their phone can register a new authenticator app after a <strong>Reset two-step</strong>.
              {' '}See when and from which device someone signed in under <strong>Login history</strong>, and if anything looks suspicious, cut them off right away with <strong>Sign out of all devices</strong>.
            </>
          ) : (
            <>
              {' '}기자 = 자기 기사 · 편집장 = 자기 매체 · 발행인 = 그룹의 모든 매체. 기자·편집장은 그룹 안 여러 매체에 소속되고 매체마다 직급을 따로 가질 수 있습니다.
              {' '}퇴사한 사람은 <strong>출입 정지</strong>로 바로 막을 수 있고(쓴 기사는 남음), 휴대폰을 잃어버린 회원은 <strong>2단계 초기화</strong>로 인증 앱을 새로 등록하게 합니다.
              {' '}<strong>로그인 기록</strong>에서 언제·어느 기기로 들어왔는지 보고, 의심스러우면 <strong>모든 기기 로그아웃</strong>으로 바로 끊습니다.
            </>
          )}
        </p>
      </header>

      {searchParams.error && <p role="alert" className="rounded-lg border border-danger/30 bg-danger/5 px-4 py-3 text-sm text-danger">{searchParams.error}</p>}
      {authError && <p className="rounded-lg border border-draft/40 bg-draft/10 px-4 py-3 text-sm">{lang === 'en' ? <>To see email addresses, run <code>supabase/groups.sql</code>.</> : <>이메일을 보려면 <code>supabase/groups.sql</code>을 실행해 주세요.</>}</p>}

      <InviteForm outlets={outlets} />

      {invitesShown.length > 0 && (
        <section>
          <h2 className="mb-2 text-[15px] font-bold">{t('가입을 기다리는 초대', 'Invitations awaiting sign-up')}</h2>
          <ul className="divide-y divide-line rounded-lg border border-line bg-white">
            {invitesShown.map((i: any) => (
              <li key={i.id} className="flex flex-wrap items-center gap-3 px-5 py-3 text-[13.5px]">
                <span className="min-w-0 break-all font-semibold">{i.email}</span>
                <span className="text-muted">{i.full_name ?? ''} · {roleLabel(i.role as UserRole, lang)} · {i.outlet?.name ?? ''} · {formatDateTime(i.created_at, lang)}</span>
                <form action={cancelInvite.bind(null, i.id)} className="ml-auto">
                  <PendingButton pending="…" confirm={t('이 초대를 취소할까요?', 'Cancel this invitation?')} className="text-[12.5px] text-muted underline underline-offset-2 hover:text-danger">{t('취소', 'Cancel')}</PendingButton>
                </form>
              </li>
            ))}
          </ul>
        </section>
      )}

      {(isSuper || pending.length > 0) && (
        <section>
          <h2 className="mb-2 flex items-center gap-2 text-[15px] font-bold">
            {t('가입 승인 대기', 'Pending sign-up approvals')}
            <span className={`rounded-full px-2 text-[12px] tabular-nums ${pending.length ? 'bg-danger text-white' : 'bg-line text-muted'}`}>{pending.length}</span>
          </h2>
          {pending.length ? (
            <ul className="divide-y divide-line rounded-lg border border-line bg-white">
              {pending.map((u) => {
                const a = info.get(u.id)
                return (
                  <li key={u.id} className="flex flex-wrap items-center gap-x-4 gap-y-3 px-5 py-4">
                    <div className="min-w-[200px] flex-1">
                      <p className="font-semibold">{u.full_name}</p>
                      <p className="mt-0.5 break-words text-[12.5px] text-muted">{a?.email ?? t('이메일 확인 불가', 'Email unavailable')} · {a?.provider === 'google' ? t('구글 가입', 'Signed up with Google') : t('이메일 가입', 'Signed up with email')} · {formatDateTime(u.created_at, lang)}</p>
                      <p className="mt-1 text-[12.5px]">
                        {t('신청 매체:', 'Requested outlet:')}{' '}
                        {u.requested_outlet_id
                          ? <strong>{outlets.find((o) => o.id === u.requested_outlet_id)?.name ?? t('다른 그룹 매체', 'Outlet in another group')}</strong>
                          : <span className="text-muted">{t('정하지 않음', 'Not specified')}</span>}
                      </p>
                    </div>
                    <form action={approveUser.bind(null, u.id)} className="flex max-w-full flex-wrap items-center gap-2">
                      <select name="role" defaultValue="reporter" aria-label={t('역할', 'Role')} className="rounded border border-line px-2 py-1.5 text-[13px]">
                        <option value="reporter">{roleLabel('reporter', lang)}</option><option value="editor">{roleLabel('editor', lang)}</option><option value="admin">{roleLabel('admin', lang)}</option>
                        {isSuper && <option value="staff">{t('IM 뉴스룸 매니저', 'IM Newsroom Manager')}</option>}
                      </select>
                      <select name="outlet_id" defaultValue={(u.requested_outlet_id && outlets.some((o) => o.id === u.requested_outlet_id) ? u.requested_outlet_id : outletId) ?? ''} aria-label={t('매체', 'Outlet')} className="min-w-0 max-w-full rounded border border-line px-2 py-1.5 text-[13px]">
                        <option value="">{t('매체 선택', 'Choose an outlet')}</option>
                        {outlets.map((o) => <option key={o.id} value={o.id}>{o.group ? `${o.group} · ` : ''}{o.name}</option>)}
                      </select>
                      <PendingButton pending={t('승인 중…', 'Approving…')} className="btn-publish px-3 py-1.5 text-[13px]">{t('승인', 'Approve')}</PendingButton>
                    </form>
                    <form action={rejectUser.bind(null, u.id)}>
                      <PendingButton pending={t('거절 중…', 'Declining…')} confirm={t(`${u.full_name}님의 가입을 거절하고 계정을 삭제할까요?`, `Decline ${u.full_name}'s sign-up and delete the account?`)} className="btn-secondary px-3 py-1.5 text-[13px] text-danger">{t('거절', 'Decline')}</PendingButton>
                    </form>
                  </li>
                )
              })}
            </ul>
          ) : (
            <p className="rounded-lg border border-line bg-white px-5 py-5 text-center text-sm text-muted">{t('승인을 기다리는 가입 신청이 없습니다. 초대한 사람은 가입하면 바로 승인됩니다.', 'No sign-up requests are waiting for approval. Invited people are approved as soon as they sign up.')}</p>
          )}
        </section>
      )}

      {isSuper && (
        <section className="rounded-lg border border-[#2F6BF0]/30 bg-[#2F6BF0]/5 p-5">
          <h2 className="text-[15px] font-bold">{t('IM 뉴스룸 매니저', 'IM Newsroom Managers')} <span className="text-[12.5px] font-normal text-muted">{t('상담 신청·업무요청 처리, 공지, 고객사 개설, 대시보드·청구서 보기', 'Handle consultation requests and work requests, announcements, create customer accounts, view dashboards and invoices')}</span></h2>
          <p className="mt-1 text-[12.5px] text-muted">{t('매니저는 매체에 소속되지 않고 직급도 없습니다. 담당 매체만 정하면, 그 매체의 업무요청이 자동으로 배정됩니다.', 'Managers do not belong to an outlet and have no rank. Just assign outlets, and work requests from those outlets are assigned to them automatically.')}</p>
          {!staffReady && <p className="mt-2 text-[12.5px] text-draft">{lang === 'en' ? <>To assign outlets, run <code>supabase/staff-outlets.sql</code>.</> : <>담당 매체를 정하려면 <code>supabase/staff-outlets.sql</code>을 실행해 주세요.</>}</p>}
          <ul className="mt-3 space-y-2">
            {members.filter((u) => u.is_staff && !u.is_super).map((u) => (
              <StaffRow key={u.id} id={u.id} name={u.full_name} email={info.get(u.id)?.email} outlets={outlets} assigned={staffOutlets[u.id] ?? []} ready={staffReady} />
            ))}
            {!members.some((u) => u.is_staff && !u.is_super) && <li className="text-[13px] text-muted">{t('아직 매니저가 없습니다. 매니저가 가입하면 승인 대기에서 “IM 뉴스룸 매니저”로 승인하거나, 아래에서 지정하세요.', 'There are no Managers yet. When a Manager signs up, approve them as “IM Newsroom Manager” under pending approvals, or appoint one below.')}</li>}
          </ul>
          <form action={appointStaff} className="mt-3 flex flex-wrap gap-2">
            <select name="user_id" defaultValue="" aria-label={t('매니저로 지정할 회원', 'Member to appoint as Manager')} className="min-w-0 max-w-full rounded border border-line bg-white px-2 py-1.5 text-[13px]">
              <option value="">{t('회원 선택', 'Choose a member')}</option>
              {members.filter((u) => !u.is_staff && !u.is_super).map((u) => <option key={u.id} value={u.id}>{u.full_name} {info.get(u.id)?.email ? `(${info.get(u.id)?.email})` : ''}</option>)}
            </select>
            <PendingButton pending={t('지정 중…', 'Appointing…')} className="btn-secondary bg-white">{t('매니저로 지정', 'Appoint as Manager')}</PendingButton>
          </form>
        </section>
      )}

      {dormant.length > 0 && (
        <DormantMembers
          canDelete={isSuper}
          list={dormant.map((u) => ({ id: u.id, name: u.full_name, email: info.get(u.id)?.email, group: groupOf[u.id] ?? null, lastSeen: lastSeen?.[u.id] ?? null }))}
        />
      )}

      {sections.map((s) => (
        <section key={s.key}>
          <h2 className="mb-2 text-[15px] font-bold">{s.title} <span className="text-[12.5px] font-normal text-muted">{t(`${s.list.length}명`, `${s.list.length} ${s.list.length === 1 ? 'person' : 'people'}`)}</span></h2>
          <UserManager users={s.list} outlets={outlets} currentUserId={user.id} emails={Object.fromEntries(Array.from(info, ([id, a]) => [id, a.email]))} groupOf={groupOf} memberships={membershipsReady ? memberships : null} canDelete={isSuper} mfa={mfa} viewerIsSuper={isSuper} lastSeen={lastSeen} loginsReady={loginsReady} />
        </section>
      ))}
    </div>
  )
}
