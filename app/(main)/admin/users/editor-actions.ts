'use server'

import { revalidatePath } from 'next/cache'
import { getCmsContext } from '@/lib/cms'
import { getT } from '@/lib/cms-t'
import { PRODUCT } from '@/lib/product'
import { ROLE_LABEL } from '@/lib/types'
import { sendInviteMail } from '@/lib/invite-mail'
import type { FormState } from './actions'

// 편집장의 회원 관리 (editor-members.sql). 자기 매체 회원만 — 권한은 DB 함수가 한 번 더 확인한다
async function editorContext() {
  const ctx = await getCmsContext()
  const { t } = await getT()
  if (!ctx.isEditorPlus) return { ...ctx, t, denied: t('편집장만 쓸 수 있습니다.', 'Only Editors-in-Chief can do this.') }
  return { ...ctx, t, denied: null as string | null }
}

function explain(message: string, t: (ko: string, en: string) => string) {
  return /editor_[a-z_]+|my_editor_outlets/.test(message) && /does not exist|schema cache|Could not find/i.test(message)
    ? t('편집장 회원 관리를 쓰려면 editor-members.sql을 실행해 주세요.', 'To use member management for Editors-in-Chief, run editor-members.sql.')
    : message
}

export async function editorApprove(id: string, role: string): Promise<FormState> {
  const { supabase, t, denied } = await editorContext()
  if (denied) return { error: denied }
  const { error } = await supabase.rpc('editor_approve_user', { target: id, new_role: role })
  if (error) return { error: explain(error.message, t) }
  revalidatePath('/', 'layout')
  return { ok: t('승인했습니다.', 'Approved.') }
}

export async function editorReject(id: string): Promise<FormState> {
  const { supabase, t, denied } = await editorContext()
  if (denied) return { error: denied }
  const { error } = await supabase.rpc('editor_reject_user', { target: id })
  if (error) return { error: explain(error.message, t) }
  revalidatePath('/', 'layout')
  return { ok: t('가입 신청을 거절했습니다.', 'Sign-up request declined.') }
}

export async function editorSetRole(id: string, outletId: string, role: string): Promise<FormState> {
  const { supabase, t, denied } = await editorContext()
  if (denied) return { error: denied }
  const { error } = await supabase.rpc('editor_set_role', { target: id, o: outletId, new_role: role })
  if (error) return { error: explain(error.message, t) }
  revalidatePath('/', 'layout')
  return { ok: t('저장했습니다.', 'Saved.') }
}

export async function editorSuspend(id: string, suspend: boolean): Promise<FormState> {
  const { supabase, t, denied } = await editorContext()
  if (denied) return { error: denied }
  const { error } = await supabase.rpc('editor_suspend_user', { target: id, suspend })
  if (error) return { error: explain(error.message, t) }
  revalidatePath('/admin/users')
  return { ok: suspend ? t('출입을 정지했습니다.', 'Access suspended.') : t('정지를 풀었습니다.', 'Suspension lifted.') }
}

export async function editorInvite(_prev: FormState, form: FormData): Promise<FormState> {
  const { supabase, t, denied } = await editorContext()
  if (denied) return { error: denied }
  const email = String(form.get('email') ?? '').trim().toLowerCase()
  const name = String(form.get('full_name') ?? '').trim().slice(0, 30)
  const role = String(form.get('role') ?? 'reporter')
  const outletId = String(form.get('outlet_id') ?? '')
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return { error: t('이메일 주소를 확인해 주세요.', 'Check the email address.') }
  if (!outletId) return { error: t('소속 매체를 골라주세요.', 'Choose the outlet they belong to.') }
  const { error } = await supabase.rpc('editor_invite', { p_email: email, p_name: name, p_role: role, o: outletId })
  if (error) {
    if (/invitations_open_email|duplicate/i.test(error.message)) return { error: t('이미 초대한 이메일입니다. 아래 초대 목록을 확인하세요.', 'This email has already been invited. Check the invitation list below.') }
    return { error: explain(error.message, t) }
  }
  revalidatePath('/admin/users')
  const { data: o } = await supabase.from('outlets').select('name').eq('id', outletId).maybeSingle()
  const mailed = await sendInviteMail({ email, fullName: name || null, outletName: o?.name ?? PRODUCT.name, role: ROLE_LABEL[role as 'reporter' | 'editor'] })
  return {
    ok: t(
      `${email}을(를) 초대했습니다${mailed ? '. 초대 메일을 보냈습니다' : ' (메일 설정 전이라 초대 메일은 못 보냈습니다. app.imnewsroom.com/signup 주소를 직접 알려 주세요)'}. 이 이메일로 가입하면 바로 승인되어 들어옵니다.`,
      `Invited ${email}${mailed ? '. An invitation email was sent' : ' (email is not set up yet, so no invitation email was sent. Please give them the app.imnewsroom.com/signup address yourself)'}. If they sign up with this email, they are approved right away.`,
    ),
  }
}

export async function editorCancelInvite(id: string): Promise<FormState> {
  const { supabase, t, denied } = await editorContext()
  if (denied) return { error: denied }
  const { error } = await supabase.rpc('editor_cancel_invite', { inv: id })
  if (error) return { error: explain(error.message, t) }
  revalidatePath('/admin/users')
  return { ok: t('초대를 취소했습니다.', 'Invitation cancelled.') }
}
