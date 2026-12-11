'use server'

import { revalidatePath } from 'next/cache'
import { redirect } from 'next/navigation'
import { getCmsContext } from '@/lib/cms'
import { getT } from '@/lib/cms-t'
import { refreshOutlets } from './refresh'

// 본인 기사 또는 편집장·관리자만 삭제. 함께 송고된 다른 매체 사본도 같이 내린다
export async function deleteArticle(id: string) {
  const { supabase, user, isEditorPlus } = await getCmsContext()
  const { t } = await getT()

  const { data: article } = await supabase.from('articles').select('id, author_id, outlet_id').eq('id', id).maybeSingle()
  if (!article) redirect('/articles')
  if (article.author_id !== user.id && !isEditorPlus) {
    redirect(`/articles/${id}?error=${encodeURIComponent(t('본인이 쓴 기사만 삭제할 수 있습니다.', 'You can only delete stories you wrote.'))}`)
  }

  // 함께 송고된 사본이 있는 매체 (홈페이지 캐시를 지우려고 미리 알아 둔다)
  const { data: copies } = await supabase.from('articles').select('outlet_id').eq('source_article_id', id)
  // syndication.sql 실행 전이면 칸이 없어 조용히 실패한다 (사본도 없음)
  await supabase.from('articles').delete().eq('source_article_id', id)

  const { data: deleted, error } = await supabase.from('articles').delete().eq('id', id).select('id')
  if (error || !deleted?.length) {
    const reason = error?.message ?? t('삭제 권한이 없습니다. 관리자에게 article-manage.sql 실행을 요청하세요.', 'You do not have permission to delete. Ask an administrator to run article-manage.sql.')
    redirect(`/articles/${id}?error=${encodeURIComponent(`${t('삭제하지 못했습니다', 'Could not delete')}: ${reason}`)}`)
  }

  await refreshOutlets([article.outlet_id, ...((copies ?? []) as { outlet_id: string | null }[]).map((c) => c.outlet_id)])
  revalidatePath('/', 'layout')
  redirect('/articles?deleted=1')
}

// 기사목록에서 여러 건 삭제: 한 건씩 지울 때와 같은 권한(본인 기사 또는 편집장 이상). 지운 수와 못 지운 기사를 돌려준다
export async function deleteArticles(ids: string[]): Promise<{ deleted: number; failed: string[] }> {
  const { supabase, user, isEditorPlus } = await getCmsContext()
  const { t } = await getT()
  const list = Array.from(new Set(ids)).filter((id) => /^[0-9a-f-]{36}$/.test(id)).slice(0, 100)
  const { data: rows } = await supabase.from('articles').select('id, title, author_id, outlet_id').in('id', list)
  const failed: string[] = []
  const outlets: (string | null)[] = []
  let deleted = 0
  for (const a of (rows ?? []) as { id: string; title: string; author_id: string; outlet_id: string | null }[]) {
    if (a.author_id !== user.id && !isEditorPlus) { failed.push(`“${a.title}”: ${t('본인이 쓴 기사만 삭제할 수 있습니다', 'You can only delete stories you wrote')}`); continue }
    const { data: copies } = await supabase.from('articles').select('outlet_id').eq('source_article_id', a.id)
    await supabase.from('articles').delete().eq('source_article_id', a.id)
    const { data: gone, error } = await supabase.from('articles').delete().eq('id', a.id).select('id')
    if (error || !gone?.length) { failed.push(`“${a.title}”: ${error?.message ?? t('삭제 권한이 없습니다', 'No permission to delete')}`); continue }
    deleted++
    outlets.push(a.outlet_id, ...((copies ?? []) as { outlet_id: string | null }[]).map((c) => c.outlet_id))
  }
  if (deleted) {
    await refreshOutlets(outlets)
    revalidatePath('/', 'layout')
  }
  return { deleted, failed }
}

// 기사 보관: 지우지 않고 비공개로 둔다 (홈페이지에서는 내려가고, 기사목록 '보관' 탭에서 다시 볼 수 있다)
//   본인 기사 또는 편집장 이상. 꺼내면 '작성중'이 되고 다시 발행·승인신청할 수 있다
export async function setArchived(id: string, archive: boolean) {
  const { supabase, user, isEditorPlus } = await getCmsContext()
  const { t } = await getT()
  const { data: article } = await supabase.from('articles').select('id, author_id, outlet_id, status').eq('id', id).maybeSingle()
  if (!article) redirect('/articles')
  if (article.author_id !== user.id && !isEditorPlus) {
    redirect(`/articles/${id}?error=${encodeURIComponent(t('본인이 쓴 기사만 보관할 수 있습니다.', 'You can only archive stories you wrote.'))}`)
  }
  const { data: copies } = await supabase.from('articles').select('outlet_id').eq('source_article_id', id)
  const patch = archive ? { status: 'archived' } : { status: 'draft', published_at: null }
  const { data: done, error } = await supabase.from('articles').update(patch).eq('id', id).select('id')
  if (error || !done?.length) {
    redirect(`/articles/${id}?error=${encodeURIComponent(`${archive ? t('보관하지 못했습니다', 'Could not archive') : t('꺼내지 못했습니다', 'Could not restore')}: ${error?.message ?? ''}`)}`)
  }
  await refreshOutlets([article.outlet_id, ...((copies ?? []) as { outlet_id: string | null }[]).map((c) => c.outlet_id)])
  revalidatePath('/', 'layout')
  redirect(archive ? '/articles?archived=1' : '/articles?restored=1')
}

// 기사목록에서 여러 건 보관: 한 건씩 보관할 때와 같은 권한(본인 기사 또는 편집장 이상). 보관한 수와 못 한 기사를 돌려준다
export async function archiveArticles(ids: string[]): Promise<{ archived: number; failed: string[] }> {
  const { supabase, user, isEditorPlus } = await getCmsContext()
  const { t } = await getT()
  const list = Array.from(new Set(ids)).filter((id) => /^[0-9a-f-]{36}$/.test(id)).slice(0, 100)
  const { data: rows } = await supabase.from('articles').select('id, title, author_id, outlet_id, status').in('id', list)
  const failed: string[] = []
  const outlets: (string | null)[] = []
  let archived = 0
  for (const a of (rows ?? []) as { id: string; title: string; author_id: string; outlet_id: string | null; status: string }[]) {
    if (a.status === 'archived') continue
    if (a.author_id !== user.id && !isEditorPlus) { failed.push(`“${a.title}”: ${t('본인이 쓴 기사만 보관할 수 있습니다', 'You can only archive stories you wrote')}`); continue }
    const { data: done, error } = await supabase.from('articles').update({ status: 'archived' }).eq('id', a.id).select('id')
    if (error || !done?.length) { failed.push(`“${a.title}”: ${error?.message ?? t('보관 권한이 없습니다', 'No permission to archive')}`); continue }
    archived++
    outlets.push(a.outlet_id)
  }
  if (archived) {
    await refreshOutlets(outlets)
    revalidatePath('/', 'layout')
  }
  return { archived, failed }
}
