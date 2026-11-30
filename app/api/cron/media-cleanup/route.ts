import { NextResponse, type NextRequest } from 'next/server'
import { createClient } from '@supabase/supabase-js'

// Supabase 예약 작업(media-auto-delete.sql)이 매일 새벽 4시(한국)에 부른다.
//   "쓰지 않는 사진 자동 삭제"를 켠 매체에서, 올린 지 7일이 지났고 어디서도 쓰지 않는 사진만 지운다.
//   무엇을 지울 수 있는지는 DB가 정한다 (media_auto_delete_batch → 저장소 정책이 그 목록만 허락).
export const maxDuration = 60
export const dynamic = 'force-dynamic'

const BUDGET_MS = 50_000
const ROUNDS = 5

export async function GET(req: NextRequest) {
  const started = Date.now()
  const secret = req.headers.get('x-cron-secret')
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL
  const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
  if (!secret || !url || !key) return NextResponse.json({ error: 'unauthorized' }, { status: 401 })

  const supabase = createClient(url, key, { auth: { persistSession: false, autoRefreshToken: false }, global: { headers: { 'x-cron-secret': secret } } })
  const { data: allowed } = await supabase.rpc('press_cron_check', { secret })
  if (allowed !== true) return NextResponse.json({ error: 'unauthorized' }, { status: 401 })

  let deleted = 0
  let failed = 0
  let rounds = 0
  let error: string | undefined
  for (; rounds < ROUNDS && Date.now() - started < BUDGET_MS; rounds++) {
    const { data, error: e } = await supabase.rpc('media_auto_delete_batch', { secret, p_limit: 100 })
    if (e) { error = e.message; break }
    const names = (data ?? []) as string[]
    if (!names.length) break
    const { data: gone, error: re } = await supabase.storage.from('media').remove(names)
    if (re) { error = re.message; failed += names.length; break }
    const n = gone?.length ?? 0
    deleted += n
    failed += names.length - n
    if (n === 0) break // 지워지지 않으면 같은 목록을 되풀이하지 않는다
  }
  return NextResponse.json({ at: new Date().toISOString(), deleted, failed, rounds, error, ms: Date.now() - started })
}
