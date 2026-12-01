'use server'

import { getCmsContext } from '@/lib/cms'
import { notify } from '@/lib/notify'
import { cmsOrigin } from '@/lib/origin'

// 기사 상태가 바뀐 뒤 화면에서 부른다: 반려 → 쓴 기자
//   실제 기사 상태가 그 일과 맞을 때만, 같은 일은 10분에 한 번만 알린다
//   "승인신청" 메일은 보내지 않는다 (편집장에게 건마다 메일이 가는 것을 원치 않는다)
//   "발행됨" 메일도 없다: 발행은 건마다 메일을 보내면 한꺼번에 발행할 때 수십 통이 쏟아지고, 기자는 뉴스룸에서 상태를 본다
const STATUS = { rejected: 'rejected' } as const

export async function notifyArticle(id: string, event: keyof typeof STATUS) {
  const { supabase, user, trial } = await getCmsContext()
  if (trial) return
  const { data: a } = await supabase.from('articles').select('id, title, status, author_id, reject_reason, outlet:outlets(name)').eq('id', id).maybeSingle()
  if (!a || a.status !== STATUS[event]) return
  if (event === 'rejected' && a.author_id === user.id) return
  const outlet = (a.outlet as unknown as { name: string } | null)?.name ?? ''
  const url = `${(await cmsOrigin())}/articles/${id}`
  const slot = Math.floor(Date.now() / 600_000)
  const kind = 'article_rejected'
  await notify(supabase, kind, id, `${kind}:${id}:${slot}`, () => (
    { subject: `[${outlet}] 반려됨: ${a.title}`, title: '기사가 반려되었습니다', lines: [`“${a.title}”`, `반려 사유: ${a.reject_reason ?? '-'}`, '고친 뒤 다시 승인신청해 주세요.'], button: { label: '기사 고치기', url: `${url}/edit` } }
  ))
}
