import type { LogoStrip as Strip } from '@/lib/sites'

// 홈페이지 맨 아래: 협력·후원·제휴 기관 로고가 오른쪽에서 왼쪽으로 천천히 흐르는 띠 (마우스를 올리면 멈추고, 움직임을 줄인 설정이면 가만히 나열)
export default function LogoStrip({ strip, en = false }: { strip: Strip; en?: boolean }) {
  if (!strip.items.length) return null
  // 로고가 적어도 화면이 비지 않게 한 묶음을 12개 이상이 되도록 반복한다
  const reps = Math.max(1, Math.ceil(12 / strip.items.length))
  const group = Array.from({ length: reps }, () => strip.items).flat()
  // 크게: 협력 기관 블록처럼 테두리 없이 큼직한 로고 (칸이 넓어진 만큼 천천히 지나가는 시간도 늘려 흐르는 속도는 비슷하게)
  const large = strip.size === 'large'
  const per = (strip.speed === 'slow' ? 6 : strip.speed === 'fast' ? 2.5 : 4) * (large ? 1.7 : 1)
  const seconds = Math.round(group.length * per)
  const logo = (it: Strip['items'][number], i: number, dup: boolean) => {
    const img = (
      // eslint-disable-next-line @next/next/no-img-element
      <img src={it.img} alt={dup ? "" : it.name} loading="eager" decoding="async" className={large ? 'max-h-full max-w-full object-contain' : 'h-full w-full object-contain'} />
    )
    return (
      <li key={`${dup ? 'b' : 'a'}${i}`} aria-hidden={dup || undefined} className={large ? 'mr-6 h-[110px] w-[180px] shrink-0 sm:h-[140px] sm:w-[240px]' : 'h-[64px] w-[140px] shrink-0 rounded border border-rule bg-white p-2'}>
        {it.url ? <a href={it.url} target="_blank" rel="noopener nofollow" tabIndex={dup ? -1 : undefined} className={large ? 'flex h-full w-full items-center justify-center' : 'block h-full w-full'} title={it.name}>{img}</a> : large ? <div className="flex h-full w-full items-center justify-center">{img}</div> : img}
      </li>
    )
  }
  return (
    <section aria-label={strip.title || (en ? 'Partners' : '협력 기관')} className={large ? 'border-t border-rule bg-white py-8' : 'border-t border-rule bg-[#FAFAFA] py-5'}>
      <style>{`@keyframes ls-run{from{transform:translateX(0)}to{transform:translateX(-50%)}}.ls-track:hover{animation-play-state:paused}@media (prefers-reduced-motion:reduce){.ls-track{animation:none!important;flex-wrap:wrap;width:auto!important}}`}</style>
      {strip.title && <h2 className={large ? 'mx-auto mb-3 max-w-[1200px] px-4 text-[16px] font-bold tracking-[-0.02em] text-brand' : 'mx-auto mb-3 max-w-[1200px] px-4 text-[13px] font-bold text-sub'}>{strip.title}</h2>}
      {/* 본문과 같은 폭(1200px) 안에서만 흐른다: 화면 전체로 퍼지지 않고, 양옆 광고와도 겹치지 않는다 */}
      <div className="mx-auto max-w-[1200px] overflow-hidden px-4" style={{ maskImage: 'linear-gradient(to right, transparent, #000 24px, #000 calc(100% - 24px), transparent)', WebkitMaskImage: 'linear-gradient(to right, transparent, #000 24px, #000 calc(100% - 24px), transparent)' }}>
        <ul className={`ls-track flex w-max ${large ? '' : 'gap-3'}`} style={{ animation: `ls-run ${seconds}s linear infinite` }}>
          {group.map((it, i) => logo(it, i, false))}
          {group.map((it, i) => logo(it, i, true))}
        </ul>
      </div>
    </section>
  )
}
