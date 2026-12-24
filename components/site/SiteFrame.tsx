import type { CSSProperties, ReactNode } from 'react'
import { PRODUCT } from '@/lib/product'
import type { SiteConfig } from '@/lib/sites'
import { isDemo } from '@/lib/public-data'
import SiteHeader from './SiteHeader'
import SiteFooter from './SiteFooter'
import AdArea from './AdArea'
import ComingSoon from './ComingSoon'
import LogoStrip from './LogoStrip'
import { siteText } from '@/lib/site-text'
import { HOME_LAYOUTS } from '@/lib/home-layouts'
import { LAYOUTS_EN } from '@/lib/home-layouts-en'

type Props = { site: SiteConfig; current?: string; children: ReactNode; home?: boolean }

export default function SiteFrame({ site, current, children, home }: Props) {
  // 오픈 준비 중: 방문자에게는 안내 화면만 (children 은 그리지 않는다)
  if (site.comingSoon) return <ComingSoon site={site} />
  const vars = {
    '--brand': site.colors.brand,
    '--brand-dark': site.colors.brandDark,
    '--gold': site.colors.gold,
    '--gold-ink': site.colors.goldInk,
  } as CSSProperties

  const t = siteText(site)
  const en = site.lang === 'en'
  // 일본어·중국어판: 그 나라 글꼴로 바꾸고(영문용 세리프에는 한자·가나가 없다), 글자 사이 줄 바꿈은 globals.css 의 data-view 규칙이 맞춘다
  const cjk = site.viewLang === 'ja' || site.viewLang === 'zh' ? site.viewLang : null
  const CJK_FONT = {
    ja: "'Noto Sans JP', 'Hiragino Kaku Gothic ProN', 'Hiragino Sans', 'Yu Gothic', Meiryo, sans-serif",
    zh: "'Noto Sans SC', 'PingFang SC', 'Microsoft YaHei', 'Hiragino Sans GB', sans-serif",
  } as const
  const CJK_CSS = {
    ja: 'https://fonts.googleapis.com/css2?family=Noto+Sans+JP:wght@400;500;700;900&display=swap',
    zh: 'https://fonts.googleapis.com/css2?family=Noto+Sans+SC:wght@400;500;700;900&display=swap',
  } as const
  return (
    <div className="site relative min-h-screen" data-layout={site.homeLayout ?? 'standard'} data-thumb-fill={site.thumbFill ?? 'gray'} style={cjk ? { ...vars, fontFamily: CJK_FONT[cjk] } : en ? { ...vars, fontFamily: "'Source Serif 4', Georgia, 'Times New Roman', serif" } : vars} lang={t.htmlLang} data-lang={t.htmlLang} data-view={cjk ?? undefined}>
      {/* 영문 매체: 문서 언어를 영어로 (루트 html 은 편집국과 같이 쓰므로 여기서 바꾼다), 미국 신문 느낌의 세리프 글꼴 */}
      {en && (
        <>
          <script dangerouslySetInnerHTML={{ __html: `document.documentElement.lang='${t.htmlLang}'` }} />
          {cjk && <link rel="stylesheet" href={CJK_CSS[cjk]} />}
          <link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Source+Serif+4:opsz,wght@8..60,400;8..60,600;8..60,700;8..60,800&display=swap" />
        </>
      )}
      {site.homeLayout === 'editorial' && !en && (
        // 미국 스타일 1: 제목용 명조(세리프) 글꼴
        <link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Noto+Serif+KR:wght@500;700;900&display=swap" />
      )}
      {isDemo && (
        <div className="bg-gold px-4 py-1.5 text-center text-[12px] font-semibold text-brand-dark">
          미리보기 화면입니다 — 표시된 기사는 레이아웃 확인용 샘플이며 실제 기사가 아닙니다.
        </div>
      )}
      {site.trial && (
        <div className="flex flex-wrap items-center justify-center gap-x-3 gap-y-1 bg-[#1F3A5F] px-4 py-2 text-center text-[12.5px] text-white">
          <span><strong>IM 뉴스룸 체험용 신문</strong>입니다 — 기사는 샘플이거나 체험 중인 분이 쓴 연습 기사입니다.</span>
          <a href={`${PRODUCT.appLive ? PRODUCT.appUrl : 'https://imcms.vercel.app'}/trial`} className="rounded bg-white px-2.5 py-0.5 font-semibold text-[#1F3A5F] hover:bg-white/90">나도 1주일 무료 체험 →</a>
        </div>
      )}
      {site.softPreview && (
        <div className="flex flex-wrap items-center justify-center gap-x-3 gap-y-1 bg-[#B54708] px-4 py-2 text-center text-[12.5px] text-white">
          <span><strong>{site.name}</strong>은(는) 오픈 준비 중이라 방문자에게는 안내 화면만 보입니다. 지금은 미리보기로 보고 있습니다.</span>
          <a href="/?preview_outlet=clear" className="rounded bg-white/20 px-2 py-0.5 hover:bg-white/30">미리보기 끝내기</a>
        </div>
      )}
      {site.preview && (
        <div className="flex items-center justify-center gap-3 bg-[#1C1F26] px-4 py-2 text-[12.5px] text-white">
          <span><strong>{site.name}</strong> {t.previewText}</span>
          <a href="/?preview_outlet=clear" className="rounded bg-white/15 px-2 py-0.5 hover:bg-white/25">{t.previewEnd}</a>
        </div>
      )}
      {(site.preview || isDemo || site.layoutDemo) && (
        // 미리보기: 홈 배치 5가지를 눌러 바꿔 가며 볼 수 있다 (고른 배치는 기사·섹션 화면에서도 유지된다)
        <nav aria-label={en ? 'Try the homepage layouts' : '홈페이지 배치 바꿔 보기'} className="flex flex-wrap items-center justify-center gap-x-2 gap-y-1.5 border-b border-rule bg-[#F3F5F8] px-3 py-2 text-[12.5px]">
          <span className="font-semibold text-sub">{en ? 'Homepage layout' : '홈페이지 배치'}</span>
          {HOME_LAYOUTS.filter((l) => l.ready).map((l) => {
            const on = (site.homeLayout ?? 'standard') === l.key
            const href = site.preview && site.outletId ? `/?preview_outlet=${site.outletId}&layout=${l.key}` : `/?layout=${l.key}`
            return (
              <a key={l.key} href={href} aria-current={on ? 'true' : undefined} className={`rounded-full px-3 py-1 ${on ? 'bg-[#1F3A5F] font-bold text-white' : 'border border-[#CBD1DB] bg-white text-body hover:border-[#1F3A5F]'}`}>
                {en ? LAYOUTS_EN.find((x) => x.key === l.key)?.name : l.name}<span className="hidden sm:inline"> · {en ? LAYOUTS_EN.find((x) => x.key === l.key)?.label : l.label}</span>
              </a>
            )
          })}
        </nav>
      )}
      <SiteHeader site={site} current={current} />
      <AdArea site={site} slot="header" className="mx-auto max-w-[1200px] px-4 pt-4" />
      {/* 넓은 화면(1840px 이상): 본문 오른쪽 바깥 빈 여백에 오른쪽 광고를 띄우고 스크롤을 따라다니게 한다.
          본문과 광고 칸을 같은 격자 칸에 겹쳐 두어, 광고가 본문보다 길면 그 높이만큼 아래 띠·푸터가 밀려 내려간다(덮지 않는다) */}
      <div className="grid">
        <main id="content" className="col-start-1 row-start-1 min-w-0">
          {/* 홈에는 화면에 보이는 큰 제목이 없어, 검색·접근성 도구가 사이트 이름을 읽도록 숨은 제목을 둔다 */}
          {home && <h1 className="sr-only">{site.nameEn && site.nameEn !== site.name ? `${site.name} ${site.nameEn}` : site.name}</h1>}
          {children}
        </main>
        <div data-fit-wing className="pointer-events-none col-start-1 row-start-1 ml-[calc(50%+616px)] hidden w-[300px] pt-7 min-[1840px]:block">
          <AdArea site={site} slot="sidebar" wing className="pointer-events-auto" />
        </div>
      </div>
      {home && <AdArea site={site} slot="home_bottom" className="mx-auto max-w-[1200px] px-4 py-6" />}
      {home && site.logoStrip && <LogoStrip strip={site.logoStrip} en={en} />}
      <SiteFooter site={site} />
    </div>
  )
}
