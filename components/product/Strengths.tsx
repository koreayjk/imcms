import type { ReactNode } from 'react'
import { Reveal } from './Motion'

// 소개 페이지(한국어·영어 공용) "강점" 섹션: 1번은 진한 카드(요금제별 막대 포함), 2~5번은 큰 카드, 6번부터는 2열 카드
const ICONS = {
  inbox: <path d="M3 13h5l1.5 3h5L16 13h5M5.5 5h13L21 13v5a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-5l2.5-8Z" />,
  spark: <path d="M12 3v4M12 17v4M3 12h4M17 12h4M6 6l2.5 2.5M15.5 15.5 18 18M6 18l2.5-2.5M15.5 8.5 18 6" />,
  share: <><circle cx="6" cy="12" r="2.5" /><circle cx="18" cy="6" r="2.5" /><circle cx="18" cy="18" r="2.5" /><path d="m8.2 10.8 7.6-3.6M8.2 13.2l7.6 3.6" /></>,
  layout: <><rect x="3" y="4" width="18" height="16" rx="2" /><path d="M3 10h18M10 10v10" /></>,
  check: <><path d="M9 12l2 2 4-4" /><circle cx="12" cy="12" r="9" /></>,
  phone: <><rect x="7" y="2.5" width="10" height="19" rx="2.5" /><path d="M11 18.5h2" /></>,
  search: <><circle cx="11" cy="11" r="6.5" /><path d="m20 20-4.2-4.2" /></>,
  chart: <path d="M4 19h16M6 16l4-5 3 3 5-7" />,
  receipt: <path d="M6 3h12v18l-3-2-3 2-3-2-3 2V3ZM9 8h6M9 12h6" />,
  scale: <path d="M12 4v16M7 20h10M4 8h16M6 8l-3 6a3 3 0 0 0 6 0L6 8ZM18 8l-3 6a3 3 0 0 0 6 0l-3-6Z" />,
}
export type StrengthIcon = keyof typeof ICONS

function Glyph({ name, className = '' }: { name: StrengthIcon; className?: string }) {
  return (
    <svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden>
      {ICONS[name]}
    </svg>
  )
}

export type Strength = { icon: StrengthIcon; title: string; lead: string; stat: string; statNote: string; points: string[] }
export type MoreStrength = { icon: StrengthIcon; title: string; lead: string; chip: string; points: string[] }
export type Limit = { label: string; value: number }

export default function Strengths({ eyebrow, heading, intro, items, more, limits, limitsLabel, locale = 'ko-KR', footnote, h2Class }: {
  eyebrow: string
  heading: ReactNode
  intro: string
  items: Strength[]
  more: MoreStrength[]
  limits: Limit[]
  limitsLabel: string
  locale?: string
  footnote: string
  h2Class: string
}) {
  const max = Math.max(1, ...limits.map((l) => l.value))
  return (
    <section id="strengths" className="scroll-mt-16 bg-white">
      <div className="mx-auto max-w-[1200px] px-4 py-24 sm:px-6 lg:py-32">
        <Reveal className="text-center">
          <p className="inline-flex items-center gap-2 rounded-full px-3 py-1 text-[12.5px] font-semibold tracking-[0.04em] text-[#1D3461]" style={{ backgroundColor: '#1D34610D', boxShadow: 'inset 0 0 0 1px #1D34611F' }}>
            <Glyph name="check" className="h-[15px] w-[15px]" />{eyebrow}
          </p>
          <h2 className={`mt-5 ${h2Class}`}>{heading}</h2>
          <p className="mx-auto mt-5 max-w-[34em] text-[17px] leading-[1.8] text-[#5B616B]">{intro}</p>
        </Reveal>
        <ol className="mt-14 space-y-5">
          {items.map((x, i) => {
            const hero = i === 0
            return (
              <li key={x.title}>
                <Reveal>
                  <div className={hero ? 'pn-shell-dark' : 'pn-shell'}>
                    <div className={`${hero ? 'pn-core-dark text-white' : 'pn-core'} grid gap-8 p-7 sm:p-10 lg:grid-cols-[0.8fr_1.2fr] lg:gap-14`}>
                      <div>
                        <p className="flex items-center gap-3">
                          <span className="grid h-9 w-9 place-items-center rounded-full bg-[#1D3461] text-[15px] font-black text-white" style={hero ? { backgroundColor: '#E8590C' } : undefined}>{i + 1}</span>
                          <span className={`grid h-9 w-9 place-items-center rounded-xl ${hero ? 'bg-white/10 text-white' : 'bg-[#1D3461]/[0.06] text-[#16294D]'}`}><Glyph name={x.icon} className="h-[19px] w-[19px]" /></span>
                        </p>
                        <p className={`mt-6 text-[40px] font-black leading-none tracking-[-0.045em] sm:text-[52px] ${hero ? 'text-white' : 'text-[#1D3461]'}`}>{x.stat}</p>
                        <p className={`mt-2 text-[14px] font-medium ${hero ? 'text-[#A9B8D6]' : 'text-[#5B616B]'}`}>{x.statNote}</p>
                        {hero && limits.length > 0 && (
                          <div className="mt-7 space-y-2.5" aria-label={limitsLabel}>
                            {limits.map((l) => (
                              <div key={l.label} className="flex items-center gap-3 text-[13px]">
                                <span className="w-[5.5em] shrink-0 text-[#A9B8D6]">{l.label}</span>
                                <span className="h-2.5 flex-1 overflow-hidden rounded-full bg-white/10"><span className="block h-full rounded-full bg-[#E8590C]" style={{ width: `${(l.value / max) * 100}%` }} /></span>
                                <span className="w-[3.2em] shrink-0 text-right font-bold tabular-nums">{l.value.toLocaleString(locale)}</span>
                              </div>
                            ))}
                          </div>
                        )}
                      </div>
                      <div>
                        <h3 className="text-[24px] font-extrabold leading-[1.3] tracking-[-0.03em] sm:text-[28px]">{x.title}</h3>
                        <p className={`mt-3 text-[16.5px] leading-[1.75] ${hero ? 'text-[#C9D4EA]' : 'text-[#5B616B]'}`}>{x.lead}</p>
                        <ul className="mt-6 space-y-3">
                          {x.points.map((t) => (
                            <li key={t} className={`flex gap-3 text-[15.5px] leading-relaxed ${hero ? 'text-[#E3E9F5]' : 'text-[#3B4048]'}`}>
                              <span className={`mt-[3px] shrink-0 text-[14px] font-bold ${hero ? 'text-[#F5A524]' : 'text-[#16294D]'}`} aria-hidden>✓</span>
                              <span>{t}</span>
                            </li>
                          ))}
                        </ul>
                      </div>
                    </div>
                  </div>
                </Reveal>
              </li>
            )
          })}
        </ol>
        <ul className="mt-5 grid gap-5 md:grid-cols-2">
          {more.map((x, i) => (
            <li key={x.title}>
              <Reveal delay={(i % 2) * 90} className="h-full">
                <div className="pn-shell h-full"><div className="pn-core h-full p-7 sm:p-8">
                  <p className="flex flex-wrap items-center gap-3">
                    <span className="grid h-9 w-9 place-items-center rounded-full bg-[#1D3461] text-[15px] font-black text-white">{items.length + i + 1}</span>
                    <span className="grid h-9 w-9 place-items-center rounded-xl bg-[#1D3461]/[0.06] text-[#16294D]"><Glyph name={x.icon} className="h-[19px] w-[19px]" /></span>
                    <span className="rounded-full bg-[#F1F3F7] px-3 py-1 text-[12.5px] font-semibold text-[#3B4048]">{x.chip}</span>
                  </p>
                  <h3 className="mt-5 text-[21px] font-extrabold leading-[1.3] tracking-[-0.03em] sm:text-[23px]">{x.title}</h3>
                  <p className="mt-2 text-[15.5px] leading-[1.7] text-[#5B616B]">{x.lead}</p>
                  <ul className="mt-5 space-y-2.5">
                    {x.points.map((t) => (
                      <li key={t} className="flex gap-3 text-[15px] leading-relaxed text-[#3B4048]"><span className="mt-[3px] shrink-0 text-[14px] font-bold text-[#16294D]" aria-hidden>✓</span><span>{t}</span></li>
                    ))}
                  </ul>
                </div></div>
              </Reveal>
            </li>
          ))}
        </ul>
        <p className="mt-8 text-center text-[12.5px] text-[#8C929B]">{footnote}</p>
      </div>
    </section>
  )
}
