'use client'

import { useState, useTransition, useActionState } from 'react'
import { useRouter } from 'next/navigation'
import { editorApprove, editorCancelInvite, editorInvite, editorReject, editorSetRole, editorSuspend } from '@/app/(main)/admin/users/editor-actions'
import type { FormState } from '@/app/(main)/admin/users/actions'
import { roleLabel } from '@/lib/types'
import { formatDateTime } from '@/lib/format'
import { useCmsLang, useT } from './cms/CmsLang'
import PendingButton from './cms/PendingButton'

export type EditorMember = {
  id: string; email: string | null; full_name: string; outlet_id: string; outlet_name: string
  member_role: 'reporter' | 'editor'; status: 'active' | 'suspended' | 'pending'; in_other_outlets: boolean
  last_sign_in_at: string | null; created_at: string
}
export type EditorInvite = { id: string; email: string; full_name: string | null; role: 'reporter' | 'editor'; outlet_name: string; created_at: string }
export type EditorOutlet = { id: string; name: string }

export function EditorInviteForm({ outlets }: { outlets: EditorOutlet[] }) {
  const t = useT()
  const lang = useCmsLang()
  const [state, action] = useActionState<FormState, FormData>(editorInvite, {})
  return (
    <form action={action} className="rounded-lg border border-line bg-white p-5">
      <h2 className="text-[15px] font-bold">{t('회원 초대', 'Invite a member')}</h2>
      <p className="mt-1 text-[12.5px] text-muted">{t('이메일로 미리 역할을 정해 두면, 그 이메일로 가입(구글 가입 포함)하는 순간 승인까지 끝난 상태로 우리 매체에 들어옵니다.', 'Set the role by email in advance, and the moment they sign up with that email (Google sign-up included) they join your outlet already approved.')}</p>
      <div className="mt-3 flex flex-wrap gap-2">
        <input name="email" type="email" required placeholder={t('이메일', 'Email')} aria-label={t('이메일', 'Email')} className="field-input w-full sm:w-56" />
        <input name="full_name" placeholder={t('이름 (선택)', 'Name (optional)')} aria-label={t('이름', 'Name')} className="field-input w-32" />
        <select name="role" defaultValue="reporter" aria-label={t('역할', 'Role')} className="rounded border border-line bg-white px-2 py-1.5 text-[13px]">
          <option value="reporter">{roleLabel('reporter', lang)}</option>
          <option value="editor">{roleLabel('editor', lang)}</option>
        </select>
        {outlets.length === 1
          ? <input type="hidden" name="outlet_id" value={outlets[0].id} />
          : (
            <select name="outlet_id" defaultValue={outlets[0]?.id} aria-label={t('매체', 'Outlet')} className="rounded border border-line bg-white px-2 py-1.5 text-[13px]">
              {outlets.map((o) => <option key={o.id} value={o.id}>{o.name}</option>)}
            </select>
          )}
        <PendingButton pending={t('보내는 중…', 'Sending…')} className="btn-primary">{t('초대', 'Invite')}</PendingButton>
      </div>
      {state.error && <p role="alert" className="mt-2 text-[13px] text-danger">{state.error}</p>}
      {state.ok && <p role="status" className="mt-2 text-[13px] text-published">{state.ok}</p>}
    </form>
  )
}

function Row({ m, isMe }: { m: EditorMember; isMe: boolean }) {
  const t = useT()
  const lang = useCmsLang()
  const router = useRouter()
  const [role, setRole] = useState<string>(m.member_role)
  const [msg, setMsg] = useState<FormState>({})
  const [busy, start] = useTransition()

  function run(fn: () => Promise<FormState>, question?: string) {
    if (question && !window.confirm(question)) return
    start(async () => {
      const r = await fn()
      setMsg(r)
      if (!r.error) router.refresh()
    })
  }

  const pending = m.status === 'pending'
  const suspended = m.status === 'suspended'
  return (
    <li className="flex flex-wrap items-center gap-x-4 gap-y-3 px-5 py-4">
      <div className="min-w-[200px] flex-1">
        <p className="font-semibold">
          {m.full_name}
          {isMe && <span className="ml-2 rounded bg-line px-1.5 py-0.5 text-[11px] font-medium text-muted">{t('나', 'Me')}</span>}
          {suspended && <span className="ml-2 rounded bg-danger/10 px-1.5 py-0.5 text-[11px] font-medium text-danger">{t('출입 정지', 'Suspended')}</span>}
        </p>
        <p className="mt-0.5 break-words text-[12.5px] text-muted">
          {m.email ?? t('이메일 확인 불가', 'Email unavailable')} · {m.outlet_name}
          {pending ? ` · ${t('가입 신청', 'Sign-up request')} ${formatDateTime(m.created_at, lang)}` : m.last_sign_in_at ? ` · ${t('마지막 로그인', 'Last sign-in')} ${formatDateTime(m.last_sign_in_at, lang)}` : ''}
        </p>
        {m.in_other_outlets && !pending && <p className="mt-0.5 text-[12px] text-muted">{t('다른 매체에도 소속된 회원입니다. 출입 정지는 발행인에게 요청하세요.', 'This member also belongs to other outlets. Ask a Publisher to suspend access.')}</p>}
        {msg.error && <p role="alert" className="mt-1 text-[12.5px] text-danger">{msg.error}</p>}
        {msg.ok && <p role="status" className="mt-1 text-[12.5px] text-published">{msg.ok}</p>}
      </div>

      {pending ? (
        <div className="flex flex-wrap items-center gap-2">
          <select value={role} onChange={(e) => setRole(e.target.value)} aria-label={t('역할', 'Role')} className="rounded border border-line px-2 py-1.5 text-[13px]">
            <option value="reporter">{roleLabel('reporter', lang)}</option>
            <option value="editor">{roleLabel('editor', lang)}</option>
          </select>
          <button type="button" disabled={busy} onClick={() => run(() => editorApprove(m.id, role))} className="btn-publish px-3 py-1.5 text-[13px] disabled:opacity-50">{t('승인', 'Approve')}</button>
          <button type="button" disabled={busy} onClick={() => run(() => editorReject(m.id), t(`${m.full_name}님의 가입을 거절하고 계정을 삭제할까요?`, `Decline ${m.full_name}'s sign-up and delete the account?`))} className="btn-secondary px-3 py-1.5 text-[13px] text-danger disabled:opacity-50">{t('거절', 'Decline')}</button>
        </div>
      ) : !isMe && (
        <div className="flex flex-wrap items-center gap-2">
          <select value={role} onChange={(e) => setRole(e.target.value)} aria-label={t('역할', 'Role')} className="rounded border border-line px-2 py-1.5 text-[13px]">
            <option value="reporter">{roleLabel('reporter', lang)}</option>
            <option value="editor">{roleLabel('editor', lang)}</option>
          </select>
          <button type="button" disabled={busy || role === m.member_role} onClick={() => run(() => editorSetRole(m.id, m.outlet_id, role))} className="btn-primary px-3 py-1.5 text-[13px] disabled:opacity-50">{t('저장', 'Save')}</button>
          {!m.in_other_outlets && (
            suspended
              ? <button type="button" disabled={busy} onClick={() => run(() => editorSuspend(m.id, false))} className="btn-secondary px-3 py-1.5 text-[13px] disabled:opacity-50">{t('정지 해제', 'Lift suspension')}</button>
              : <button type="button" disabled={busy} onClick={() => run(() => editorSuspend(m.id, true), t(`${m.full_name}님의 출입을 정지할까요? 쓴 기사는 그대로 남고, 언제든 풀 수 있습니다.`, `Suspend ${m.full_name}'s access? Their stories remain and you can lift this at any time.`))} className="btn-secondary px-3 py-1.5 text-[13px] text-danger disabled:opacity-50">{t('출입 정지', 'Suspend')}</button>
          )}
        </div>
      )}
    </li>
  )
}

export function EditorMemberList({ members, meId }: { members: EditorMember[]; meId: string }) {
  const t = useT()
  const pending = members.filter((m) => m.status === 'pending')
  const active = members.filter((m) => m.status !== 'pending')
  return (
    <>
      <section>
        <h2 className="mb-2 flex items-center gap-2 text-[15px] font-bold">
          {t('가입 승인 대기', 'Pending sign-up approvals')}
          <span className={`rounded-full px-2 text-[12px] tabular-nums ${pending.length ? 'bg-danger text-white' : 'bg-line text-muted'}`}>{pending.length}</span>
        </h2>
        {pending.length
          ? <ul className="divide-y divide-line rounded-lg border border-line bg-white">{pending.map((m) => <Row key={m.id + m.outlet_id} m={m} isMe={false} />)}</ul>
          : <p className="rounded-lg border border-line bg-white px-5 py-5 text-center text-sm text-muted">{t('승인을 기다리는 가입 신청이 없습니다. 초대한 사람은 가입하면 바로 승인됩니다.', 'No sign-up requests are waiting for approval. Invited people are approved as soon as they sign up.')}</p>}
      </section>
      <section>
        <h2 className="mb-2 text-[15px] font-bold">{t('우리 매체 회원', 'Our outlet\'s members')}</h2>
        {active.length
          ? <ul className="divide-y divide-line rounded-lg border border-line bg-white">{active.map((m) => <Row key={m.id + m.outlet_id} m={m} isMe={m.id === meId} />)}</ul>
          : <p className="rounded-lg border border-line bg-white px-5 py-5 text-center text-sm text-muted">{t('아직 회원이 없습니다.', 'No members yet.')}</p>}
      </section>
    </>
  )
}

export function EditorInviteList({ invites }: { invites: EditorInvite[] }) {
  const t = useT()
  const lang = useCmsLang()
  const router = useRouter()
  const [err, setErr] = useState('')
  const [busy, start] = useTransition()
  if (!invites.length) return null
  return (
    <section>
      <h2 className="mb-2 text-[15px] font-bold">{t('가입을 기다리는 초대', 'Invitations awaiting sign-up')}</h2>
      <ul className="divide-y divide-line rounded-lg border border-line bg-white">
        {invites.map((i) => (
          <li key={i.id} className="flex flex-wrap items-center gap-3 px-5 py-3 text-[13.5px]">
            <span className="min-w-0 break-all font-semibold">{i.email}</span>
            <span className="text-muted">{i.full_name ?? ''} · {roleLabel(i.role, lang)} · {i.outlet_name} · {formatDateTime(i.created_at, lang)}</span>
            <button type="button" disabled={busy} onClick={() => { if (!window.confirm(t('이 초대를 취소할까요?', 'Cancel this invitation?'))) return; start(async () => { const r = await editorCancelInvite(i.id); setErr(r.error ?? ''); if (!r.error) router.refresh() }) }} className="ml-auto text-[12.5px] text-muted underline underline-offset-2 hover:text-danger disabled:opacity-50">{t('취소', 'Cancel')}</button>
          </li>
        ))}
      </ul>
      {err && <p role="alert" className="mt-2 text-[13px] text-danger">{err}</p>}
    </section>
  )
}
