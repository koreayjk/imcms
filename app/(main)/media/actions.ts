'use server'

import { revalidatePath } from 'next/cache'
import { getCmsContext } from '@/lib/cms'
import { getT } from '@/lib/cms-t'

// 쓰지 않는 사진 자동 삭제 켜기/끄기 (DB 함수가 편집장 이상인지 확인한다)
export async function setMediaAutoDelete(outletId: string, on: boolean): Promise<{ error?: string }> {
  const { t } = await getT()
  const { supabase, outletId: mine, isSuper } = await getCmsContext()
  if (!isSuper && mine !== outletId) return { error: t('이 매체의 설정은 바꿀 수 없습니다.', 'You cannot change settings for this outlet.') }
  const { error } = await supabase.rpc('set_media_auto_delete', { o: outletId, p_on: on })
  if (error) return { error: /set_media_auto_delete|function/i.test(error.message) ? t('자동 삭제 설정이 아직 끝나지 않았습니다. 운영팀이 media-auto-delete.sql을 실행해야 합니다.', 'Auto-delete has not been set up yet. The IM Newsroom team needs to run media-auto-delete.sql.') : error.message }
  revalidatePath('/media')
  return {}
}

// 즐겨찾기(별표) 사진 켜기/끄기: 그 매체 구성원 (기자는 자기가 올린 사진만, DB 함수가 확인한다)
export async function toggleFavorite(outletId: string, name: string, on: boolean): Promise<{ error?: string }> {
  const { t } = await getT()
  const { supabase, outletId: mine, isSuper } = await getCmsContext()
  if (!isSuper && mine !== outletId) return { error: t('이 매체의 사진은 즐겨찾기할 수 없습니다.', 'You cannot favorite photos of this outlet.') }
  const { error } = await supabase.rpc('toggle_media_favorite', { o: outletId, p_name: name, p_on: on })
  if (error) return { error: /toggle_media_favorite|function/i.test(error.message) ? t('즐겨찾기 설정이 아직 끝나지 않았습니다. 운영팀이 media-favorites.sql을 실행해야 합니다.', 'Favorites have not been set up yet. The IM Newsroom team needs to run media-favorites.sql.') : error.message }
  return {}
}

export type DeleteResult = { deleted: number; inUse: number; noPermission: number; failed: number; error?: string }

// 저장 파일 지우기: 기사·수정 이력·광고 배너·로고에서 쓰는 파일과 남의 파일(기자)은 DB 함수가 걸러낸다.
//   마지막 삭제는 로그인한 본인 권한(RLS)으로 하므로, 여기서 권한을 넓히지 않는다
export async function deleteFiles(outletId: string, bucket: string, names: string[]): Promise<DeleteResult> {
  const { t } = await getT()
  const none: DeleteResult = { deleted: 0, inUse: 0, noPermission: 0, failed: 0 }
  if (bucket !== 'media' && bucket !== 'videos') return { ...none, error: t('저장소를 확인해 주세요.', 'Please check the storage bucket.') }
  const list = Array.from(new Set(names)).slice(0, 100)
  if (!list.length) return { ...none, error: t('지울 파일을 골라 주세요.', 'Select the files to delete.') }
  if (list.some((n) => typeof n !== 'string' || !n.startsWith(`${outletId}/`) || n.includes('..'))) return { ...none, error: t('이 매체의 파일만 지울 수 있습니다.', 'You can only delete files that belong to this outlet.') }

  const { supabase, outletId: mine, isSuper } = await getCmsContext()
  if (!isSuper && mine !== outletId) return { ...none, error: t('이 매체의 파일은 지울 수 없습니다.', 'You cannot delete files that belong to this outlet.') }

  const { data, error } = await supabase.rpc('outlet_file_status', { o: outletId, p_names: list })
  if (error) return { ...none, error: /outlet_file_status|function/i.test(error.message) ? t('저장 파일 관리 설정이 아직 끝나지 않았습니다. 운영팀이 media-manager.sql을 실행해야 합니다.', 'File management has not been set up yet. The IM Newsroom team needs to run media-manager.sql.') : error.message }
  const rows = (data ?? []) as { file_name: string; can_delete: boolean; in_use: boolean }[]
  const ok = rows.filter((r) => r.can_delete && !r.in_use).map((r) => r.file_name)
  const inUse = rows.filter((r) => r.in_use).length
  const noPermission = rows.filter((r) => !r.can_delete).length

  let deleted = 0
  for (let i = 0; i < ok.length; i += 100) {
    const { data: gone, error: e } = await supabase.storage.from(bucket).remove(ok.slice(i, i + 100))
    if (e) return { deleted, inUse, noPermission, failed: ok.length - deleted, error: `${t('지우다 멈췄습니다', 'Deletion stopped')}: ${e.message}` }
    deleted += gone?.length ?? 0
  }
  revalidatePath('/media')
  return { deleted, inUse, noPermission, failed: ok.length - deleted }
}
