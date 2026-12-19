import { NextResponse, type NextRequest } from 'next/server'
import { createClient } from '@supabase/supabase-js'
import { collectSource, runPool } from '@/lib/press'
import { PRESS_SOURCES } from '@/lib/press-sources'

// Supabase 예약 작업(press-cron.sql)이 30분마다 부른다. 로그인 없이 동작하므로 DB 안의 비밀 열쇠로 확인한다
export const preferredRegion = 'icn1'
export const maxDuration = 60
export const dynamic = 'force-dynamic'

export async function GET(req: NextRequest) {
  const secret = req.headers.get('x-cron-secret')
  if (!secret || !process.env.NEXT_PUBLIC_SUPABASE_URL) return NextResponse.json({ error: 'unauthorized' }, { status: 401 })

  const supabase = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL, process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!, {
    auth: { persistSession: false, autoRefreshToken: false },
  })
  const { data: allowed } = await supabase.rpc('press_cron_check', { secret })
  if (allowed !== true) return NextResponse.json({ error: 'unauthorized' }, { status: 401 })

  // 모든 출처를 한꺼번에 요청하면 연결이 모자라 절반 넘게 'fetch failed' 가 났다 → 12곳씩만 가져온다 (lib/press.ts runPool)
  //   시간(40초 안)이 모자라 못 한 출처는 다음 번 차례로 미룬다. 매번 같은 뒤쪽 출처만 밀리지 않게 시작 위치를 30분마다 옮긴다
  const results: { source: string; ok: boolean; added: number; message: string | null }[] = []
  const slot = Math.floor(Date.now() / (30 * 60 * 1000))
  const shift = (slot * 37) % PRESS_SOURCES.length
  const ordered = [...PRESS_SOURCES.slice(shift), ...PRESS_SOURCES.slice(0, shift)]
  const skipped = await runPool(ordered, async (s) => {
    const r = await collectSource(s)
    const { data, error } = await supabase.rpc('press_ingest', {
      secret,
      p_source_key: s.key,
      p_ok: r.ok,
      p_message: r.message,
      p_rows: r.rows,
    })
    results.push({ source: s.key, ok: r.ok && !error, added: typeof data === 'number' ? data : 0, message: error?.message ?? r.message })
  }, 12, 40_000)
  return NextResponse.json({ at: new Date().toISOString(), skipped, results })
}
