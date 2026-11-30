import { CmsLangProvider } from '@/components/cms/CmsLang'
import BulkAiProvider from '@/components/cms/BulkAiProvider'
import type { Viewport } from 'next'
import { APP_METADATA } from '@/lib/brand'
import { Suspense } from 'react'
import AppServiceWorker from '@/components/AppServiceWorker'
import ScrollKeeper from '@/components/cms/ScrollKeeper'
import Rail from '@/components/cms/Rail'
import { outletHomeUrl } from '@/lib/product'
import TopBar from '@/components/cms/TopBar'
import TrialBar from '@/components/cms/TrialBar'
import ViewAsBar from '@/components/cms/ViewAs'
import { getCmsContext } from '@/lib/cms'
import { hasUnreadReply } from '@/lib/support'
import { ticketScope, viewGroupOutletIds } from '@/lib/view-scope'
import { GRACE_DAYS, holdFrom, kstToday } from '@/lib/billing'
import { formatDate } from '@/lib/format'
import { isPrepNow } from '@/lib/sites'
import { stepStates } from '@/lib/onboarding-guide'
import { makeT } from '@/lib/cms-i18n'

// 편집국: 아이폰 사파리는 글씨가 16px보다 작은 입력칸(매체 고르기 등)을 누르면 화면을 확대하고 그대로 둬서 좌우가 잘린다 → 자동 확대를 막는다
//   (아이폰은 두 손가락 확대는 그대로 된다)
export const viewport: Viewport = { width: 'device-width', initialScale: 1, maximumScale: 1, viewportFit: 'cover', themeColor: '#1D3461' }
export const metadata = APP_METADATA

export default async function MainLayout({ children }: { children: React.ReactNode }) {
  const ctx = await getCmsContext()
  const { supabase, user, profile, outletId, isSuper, isStaff, isGroupAdmin, isEditorPlus, trial, viewAs, canViewAs, real, lang } = ctx

  // 알림 숫자와 매체 목록은 한꺼번에 가져온다 (하나씩 기다리면 그만큼 느려진다)
  // 승인 대기 가입자: 총관리자는 전체, 발행인은 우리 그룹 매체로 신청한 사람 (DB 권한이 보이는 만큼만 센다)
  const pendingQ = isGroupAdmin
    ? supabase.from('profiles').select('id', { count: 'exact', head: true }).eq('approved', false)
    : profile?.role === 'editor'
      // 편집장: 우리 매체로 신청한 승인 대기자 (editor-members.sql 전이면 0)
      ? (async () => {
          const { data } = await supabase.rpc('editor_members')
          return { count: ((data ?? []) as { status: string; outlet_id: string }[]).filter((m) => m.status === 'pending' && (!viewAs || m.outlet_id === outletId)).length }
        })()
      : Promise.resolve({ count: 0 })
  // 고객센터 알림: 운영팀(총관리자·매니저)은 새 요청 수, 회원사는 읽지 않은 답변 수 (support.sql 전이면 0)
  //   보기 모드(운영팀이 편집장·발행인 화면으로 보는 중)에는 고객센터 목록과 같은 범위(보는 매체의 요청)만 센다.
  //   그렇지 않으면 내 계정의 다른 매체 요청 답변이 배지에 잡혀, 들어가면 아무것도 없는 빨간 숫자가 남는다
  const ticketQ = isStaff
    ? supabase.from('support_tickets').select('id').eq('status', 'received').limit(99)
    : viewAs
      ? ticketScope(supabase.from('support_tickets').select('last_staff_reply_at, requester_read_at').not('last_staff_reply_at', 'is', null).limit(99), ctx, user.id, await viewGroupOutletIds(supabase, ctx))
      : supabase.from('support_tickets').select('last_staff_reply_at, requester_read_at').eq('requester_id', user.id).not('last_staff_reply_at', 'is', null).limit(99)
  // 운영팀: 아직 연락하지 않은 상담 신청 수
  const leadQ = isStaff
    ? supabase.from('beta_requests').select('id', { count: 'exact', head: true }).eq('status', 'new')
    : Promise.resolve({ count: 0 })
  // 운영팀: 아직 확인하지 않은 개선 요청 수 (feedback.sql 전이면 0)
  const feedbackQ = isStaff
    ? supabase.from('feedback_posts').select('id', { count: 'exact', head: true }).eq('status', 'received')
    : Promise.resolve({ count: 0 })
  // 편집장 이상: 아직 확인하지 않은 홈페이지 광고문의 수 (inquiries.sql 전이면 0). 운영팀은 고객 매체 문의를 세지 않는다
  const inquiryQ = !isStaff && isEditorPlus && outletId
    ? supabase.from('site_inquiries').select('id', { count: 'exact', head: true }).eq('outlet_id', outletId).eq('status', 'new')
    : Promise.resolve({ count: 0 })
  // 편집장 이상·운영팀: 승인을 기다리는 새 댓글 수 (comments.sql 전이면 0)
  const commentQ = isEditorPlus || isStaff
    ? (outletId ? supabase.from('comments').select('id', { count: 'exact', head: true }).eq('status', 'pending').eq('outlet_id', outletId) : supabase.from('comments').select('id', { count: 'exact', head: true }).eq('status', 'pending'))
    : Promise.resolve({ count: 0 })
  // 개통 진행 현황 메뉴 (launch-hub.sql 전이면 숫자 0): 고객은 개통(정식 오픈) 전까지, 운영팀은 새 고객 글 수
  const onboardQ = !isStaff && !trial && outletId && isEditorPlus
    ? supabase.from('outlets').select('site, created_at').eq('id', outletId).maybeSingle()
    : Promise.resolve({ data: null })
  const staffCommentQ = isStaff
    ? supabase.from('launch_comments').select('id', { count: 'exact', head: true }).eq('from_staff', false).eq('staff_seen', false)
    : Promise.resolve({ count: 0 })
  // 발행인·총관리자는 관리하는 매체 사이를 오간다 (DB 권한이 보이는 매체만 돌려준다)
  const outletQuery = (fields: string) => {
    const q = supabase.from('outlets').select(fields).order('created_at')
    return isGroupAdmin || isStaff ? q : q.eq('id', outletId ?? '00000000-0000-0000-0000-000000000000')
  }
  const [{ count: pendingCount }, { data: tickets }, { count: leadCount }, { count: feedbackCount }, outletRes, { data: onboardOutlet }, { count: staffOnboardingCount }, { count: inquiryCount }, { count: commentCount }] = await Promise.all([
    pendingQ, ticketQ, leadQ, feedbackQ, outletQuery('id, name, domain, publisher:publishers(name)'), onboardQ, staffCommentQ, inquiryQ, commentQ,
  ])
  let onboarding = isPrepNow((onboardOutlet?.site ?? {}) as { comingSoon?: boolean; openAt?: string })
  // 오픈한 뒤에도 마지막 단계(검색 등록·오픈 후 점검)가 끝날 때까지는 고객에게 개통 현황을 보여 준다
  //   최근 두 달 안에 만든 매체만 확인한다 (예전 고객은 체크리스트를 쓰지 않았다)
  const createdAt = (onboardOutlet as { created_at?: string } | null)?.created_at
  if (!onboarding && outletId && createdAt && Date.now() - Date.parse(createdAt) < 60 * 86_400_000) {
    const { data: doneKeys, error: progErr } = await supabase.rpc('launch_progress', { o: outletId })
    if (!progErr && Array.isArray(doneKeys) && doneKeys.length) {
      const doneMap = Object.fromEntries((doneKeys as string[]).map((k) => [k, true]))
      onboarding = !stepStates(doneMap, true).every((x) => x === 'done')
    }
  }
  // 고객: 운영팀이 코멘트를 쓰거나 체크한 새 소식 수 (내가 개통 현황을 연 뒤부터 센다, launch-notice.sql 전이면 0)
  let onboardingCount = 0
  if (onboarding && outletId) {
    const { data: n } = await supabase.rpc('launch_unseen', { o: outletId })
    onboardingCount = typeof n === 'number' ? n : 0
  }
  const supportCount = isStaff
    ? (tickets ?? []).length
    : ((tickets ?? []) as { last_staff_reply_at: string | null; requester_read_at: string | null }[]).filter(hasUnreadReply).length
  let { data: outlets } = outletRes
  // groups.sql 실행 전에는 그룹 연결이 없으므로 이름만
  if (outletRes.error) ({ data: outlets } = await outletQuery('id, name, domain'))
  let list = ((outlets ?? []) as any[]).map((o) => ({ id: o.id as string, name: o.name as string, domain: (o.domain as string | null) ?? null, group: (o.publisher?.name as string | undefined) ?? null, role: null as string | null }))
  // 기자·편집장: 소속된 매체들 사이를 오간다 (매체마다 직급이 다를 수 있다, outlet-members.sql 전이면 지금 매체 하나)
  if (!isGroupAdmin && !isStaff) {
    const { data: mine } = await supabase.from('outlet_members').select('role, outlet:outlets(id, name, domain, publisher:publishers(name))').eq('profile_id', user.id).order('created_at')
    const rows = ((mine ?? []) as any[]).filter((m) => m.outlet)
    if (rows.length) {
      list = rows.map((m) => ({ id: m.outlet.id as string, name: m.outlet.name as string, domain: (m.outlet.domain as string | null) ?? null, group: (m.outlet.publisher?.name as string | undefined) ?? null, role: m.role as string }))
    }
  }
  // 매니저: 담당 매체를 맨 위에 (staff-outlets.sql 전이면 그대로)
  if (isStaff && !isSuper) {
    const { data: mine } = await supabase.from('staff_outlets').select('outlet_id').eq('staff_id', user.id)
    const assigned = new Set(((mine ?? []) as { outlet_id: string }[]).map((m) => m.outlet_id))
    list = [...list.filter((o) => assigned.has(o.id)), ...list.filter((o) => !assigned.has(o.id))]
  }
  // 보기 모드: 발행인 화면은 이 매체가 속한 그룹의 매체만, 편집장·기자 화면은 이 매체만 고를 수 있게 한다
  if (viewAs) {
    const cur = list.find((o) => o.id === outletId)
    if (cur) list = viewAs === 'group' ? list.filter((o) => o.group === cur.group) : list.filter((o) => o.id === cur.id)
  }
  const current = list.find((o) => o.id === outletId) ?? null

  // 이용료 미납 (billing-dunning.sql): 제한 중이면 빨간 띠, 납부 기한이 지났으면(유예 중) 노란 띠. 운영팀에게는 안 보인다
  let billing: { hold: boolean; overdue: { id: string; month: string; due: string } | null } = { hold: false, overdue: null }
  if (outletId && !isStaff && !trial) {
    const [{ data: o }, { data: inv }] = await Promise.all([
      supabase.from('outlets').select('billing_hold').eq('id', outletId).maybeSingle(),
      isEditorPlus
        ? supabase.from('invoices').select('id, month, due_date').eq('outlet_id', outletId).eq('status', 'unpaid').gt('total', 0).lt('due_date', kstToday()).order('due_date').limit(1)
        : Promise.resolve({ data: [] as { id: string; month: string; due_date: string }[] }),
    ])
    const first = ((inv ?? []) as { id: string; month: string; due_date: string }[])[0]
    billing = { hold: !!(o as { billing_hold?: boolean } | null)?.billing_hold, overdue: first ? { id: first.id, month: first.month, due: first.due_date } : null }
  }
  const t = makeT(lang)
  const monthText = (m: string) => lang === 'en' ? new Date(2000, Number(m.slice(5, 7)) - 1, 1).toLocaleString('en-US', { month: 'long' }) : `${Number(m.slice(5, 7))}월`

  // 화면 높이 단위(dvh)가 창 크기를 잘못 기억하는 브라우저가 있어, 화면 전체에 붙이는 방식으로 높이를 정한다
  return (
    <CmsLangProvider lang={lang}>
    <BulkAiProvider>
    <div className="fixed inset-0 flex overflow-hidden bg-[#F4F5F7] print:static print:block print:h-auto print:overflow-visible print:bg-white">
      <AppServiceWorker />
      <div className="contents print:hidden">
        <Rail userName={profile?.full_name ?? user.email ?? ''} role={profile?.role ?? null} isSuper={isSuper} isStaff={isStaff} isGroupAdmin={isGroupAdmin} pendingCount={pendingCount ?? 0} supportCount={supportCount} leadCount={leadCount ?? 0} feedbackCount={feedbackCount ?? 0} inquiryCount={inquiryCount ?? 0} commentCount={commentCount ?? 0} onboarding={onboarding} onboardingCount={onboardingCount} staffOnboardingCount={staffOnboardingCount ?? 0} />
      </div>
      <div className="flex min-w-0 flex-1 flex-col">
        {trial && <TrialBar role={trial.role} daysLeft={trial.daysLeft} />}
        {viewAs && <ViewAsBar viewAs={viewAs} />}
        {billing.hold ? (
          <div role="alert" className="flex flex-wrap items-center gap-x-3 gap-y-1 bg-danger px-4 py-2 text-[13px] text-white print:hidden">
            <strong>{t('이용료가 밀려 편집국 이용이 제한되었습니다.', 'Newsroom access is restricted because of an overdue balance.')}</strong>
            <span className="opacity-90">{t('기사 쓰기·고치기·발행과 AI 기능을 쓸 수 없습니다. 신문 홈페이지는 그대로 열려 있습니다.', 'Writing, editing and publishing stories and AI features are unavailable. Your newspaper’s homepage remains online.')}</span>
            {isEditorPlus
              ? <a href={billing.overdue ? `/support/invoices/${billing.overdue.id}` : '/support/invoices'} className="ios-app-hide ml-auto rounded bg-white px-3 py-1 font-semibold text-danger">{t('결제하면 바로 풀립니다 →', 'Pay to lift the restriction right away →')}</a>
              : <span className="ml-auto opacity-90">{t('발행인·편집장에게 알려 주세요.', 'Please let your Publisher or Editor-in-Chief know.')}</span>}
          </div>
        ) : billing.overdue ? (
          <div role="status" className="flex flex-wrap items-center gap-x-3 gap-y-1 bg-[#FFF4D6] px-4 py-2 text-[13px] text-[#7A4B00] print:hidden">
            <strong>{t(`${monthText(billing.overdue.month)} 이용료의 납부 기한(${formatDate(billing.overdue.due)})이 지났습니다.`, `The payment deadline (${formatDate(billing.overdue.due, lang)}) for the ${monthText(billing.overdue.month)} fee has passed.`)}</strong>
            <span>{t(`${GRACE_DAYS}일 안에 결제하지 않으면 ${formatDate(holdFrom(billing.overdue.due))}부터 기사 쓰기·발행이 제한됩니다.`, `If you do not pay within ${GRACE_DAYS} days, writing and publishing will be restricted from ${formatDate(holdFrom(billing.overdue.due), lang)}.`)}</span>
            <a href={`/support/invoices/${billing.overdue.id}`} className="ios-app-hide ml-auto rounded bg-[#7A4B00] px-3 py-1 font-semibold text-white">{t('지금 결제하기 →', 'Pay now →')}</a>
          </div>
        ) : null}
        <TopBar
          outletName={current?.name ?? null}
          groupName={current?.group ?? null}
          siteUrl={current ? outletHomeUrl({ id: outletId ?? '', domain: current.domain }) : '/'}
          outlets={isGroupAdmin || isStaff || list.length > 1 ? list : []}
          currentOutletId={outletId}
          userName={profile?.full_name ?? user.email ?? ''}
          role={profile?.role ?? null}
          isSuper={isSuper}
          isStaff={isStaff}
          viewAsPicker={canViewAs ? { viewAs, staff: real.isStaff } : null}
        />
        <main id="app-main" className="relative min-w-0 flex-1 overflow-y-auto overflow-x-hidden pb-[calc(56px+env(safe-area-inset-bottom))] md:pb-0 print:overflow-visible print:pb-0">{children}</main>
        <Suspense fallback={null}><ScrollKeeper /></Suspense>
      </div>
    </div>
    </BulkAiProvider>
    </CmsLangProvider>
  )
}
