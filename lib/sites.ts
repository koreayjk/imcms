import { FOREIGN_TOPICS, PRESS_FIELDS, PRESS_SOURCES, type ForeignTopic, type PressField } from './press-sources'
export type SectionConfig = {
  slug: string
  name: string
  description?: string
  specialty?: boolean
  // 2차 메뉴: 상위 섹션 slug (없으면 1차 메뉴)
  parent?: string
  // 메뉴에서 이 섹션 앞에 구분선 (카테고리 관리에서 정함. 없으면 전문 섹션 시작 자리)
  divider?: boolean
}

// 홈 배치 'bands': 1차 섹션을 차례로 띠처럼 쌓는다 (Israel Today 등). style 로 띠 모양을 고른다
export type HomeBandStyle = 'news' | 'brief' | 'feature' | 'grid' | 'video' | 'shop'
export type HomeBand = { slug: string; style: HomeBandStyle; title?: string; tagline?: string }

import { parseAiBotMode, type AiBotMode } from '@/lib/ai-crawlers'
import { isOpenZone } from '@/lib/zoned-time'
import { parseHomeLayout, type HomeLayout } from '@/lib/home-layouts'
export type LogoMode = 'mark' | 'full' | 'text'
// 로고 크기: 이미지에 여백이 많아 작아 보일 때 키운다
export type LogoSize = 'normal' | 'large' | 'xlarge'

// 홈 오른쪽 '숫자 판' (예: 선교 통계). 숫자는 편집국 홈페이지 설정에서 고친다. 출처를 반드시 함께 적는다
export type StatItem = { label: string; value: string; note?: string; source?: string; url?: string }
export type StatsBoard = { title: string; items: StatItem[]; footnote?: string }

export type SiteLegal = {
  company: string
  ceo: string
  publisher: string
  editor: string
  youthOfficer: string
  registrationNo: string
  registeredAt: string
  bizNo: string
  postcode: string
  address: string
  phone: string
  email: string
}

export type SiteConfig = {
  key: string
  // DB 매체 ID (DB 설정으로 만든 사이트만)
  outletId?: string
  // 도메인 연결 전 미리보기로 보고 있는지
  preview?: boolean
  // 오픈 준비 중: 켜져 있으면 방문자에게는 안내 화면만 보인다 (홈페이지 설정의 "오픈 준비 중" 스위치)
  comingSoon?: boolean
  // 예약 오픈: 이 시각(절대 시각, ISO)이 되면 오픈 준비 중 화면이 저절로 풀리고 검색 노출 설정이 적용된다 (openTz 는 입력·표시에 쓴 시간대)
  openAt?: string
  openTz?: string
  // 오픈 준비 중 스위치와 상관없이 홈페이지 설정에 저장된 검색 노출 값 (예약 오픈 시각이 지나면 이 값이 쓰인다)
  openIndexable?: boolean
  // 홈페이지 맨 아래에 오른쪽에서 왼쪽으로 흐르는 로고 띠 (협력·후원·제휴 기관)
  // 홈페이지 위쪽 '편집국 로그인' 링크를 숨긴다 (고객이 원하는 매체만. 편집국 주소로는 그대로 로그인한다)
  hideLogin?: boolean
  logoStrip?: LogoStrip
  // 머리글 로고 양옆 기관 배너 (PC). 있으면 로고를 가운데에 두고 메뉴를 로고 아래 줄로 내린다
  headerBanners?: HeaderBanners
  // 하단에 보이는 SNS 링크 줄 (유튜브·인스타그램 등)
  socials?: SocialLink[]
  // SNS 줄 앞에 붙는 제목 (비우면 "공식 SNS")
  socialsTitle?: string
  // 홈페이지 "쇼츠" 구역 (유튜브 채널의 쇼츠를 자동으로 가져온다)
  shorts?: ShortsSettings
  // 구글 '선호하는 소스' 버튼 (구글이 이 매체를 아직 모르면 '결과 없음'이 나오므로 운영팀이 확인한 뒤에만 켠다)
  googlePreferred?: boolean
  // 광고 자리 설정 (끈 자리, 오른쪽 광고 개수)
  adSlots?: AdSlotSettings
  // 오픈 준비 중인 매체를 미리보기로 열어 보는 중 (방문자에게는 안내 화면이 보인다)
  softPreview?: boolean
  domains: string[]
  // 정식 오픈 전(테스트 기사가 있는 동안)에는 false로 두어 검색엔진 수집을 막는다
  indexable: boolean
  name: string
  nameEn: string
  slogan: string
  sloganEn: string
  description: string
  // 첫 화면 전문 섹션 묶음의 제목 (예: 케어 전문뉴스, 국제물류 전문뉴스)
  specialtyTitle: string
  // 해운 운임지수(SCFI·KCCI) 위젯을 홈 오른쪽에 보여줄지
  indexWidget?: boolean
  // 검색 포털 소유 확인 코드 (네이버 서치어드바이저·구글 서치콘솔)
  // daum: 다음 웹마스터도구 인증 줄 (robots.txt에 그대로 넣는다)
  verification?: { naver?: string; google?: string; bing?: string; daum?: string }
  logoMark: string
  // mark: 심볼 + 매체 이름 글자 / full: 로고 이미지만 / text: 매체 이름 글자만
  logoMode?: LogoMode
  logoSize?: LogoSize
  colors: { brand: string; brandDark: string; gold: string; goldInk: string }
  sections: SectionConfig[]
  // 보도자료함 "추천" 탭: 제목·요약에 이 단어가 있으면 이 매체와 관련 있는 보도자료로 본다
  pressKeywords: string[]
  legal: SiteLegal
  // 홈 배치 (lib/home-layouts.ts): standard(한국 1, 기본) / bands(한국 3, 섹션 띠)
  homeLayout?: HomeLayout
  bands?: HomeBand[]
  // 띠를 따로 정하지 않아 섹션 순서대로 자동 구성했는지 (true면 한국 스타일 3의 전용 첫 화면, 직접 정한 띠가 있으면 예전 모양 그대로)
  autoBands?: boolean
  // 매체를 연 날 (정책 페이지 시행일이 열기 전 날짜로 나오지 않게)
  createdAt?: string
  // 소개 페이지 샘플 매체: ?layout= 으로 홈 배치를 바꿔 보는 바를 보여 준다 (public-data currentSite 가 주소를 보고 정한다)
  layoutDemo?: boolean
  // SHOP 띠·메뉴에서 연결할 쇼핑몰 주소 (없으면 '준비 중')
  shopUrl?: string
  // 보도자료함에 해외 언론(영문) 자료도 보여줄지 (묶음: 이스라엘 언론, 해외 교육·유학 언론)
  pressForeign?: boolean
  pressForeignTopics?: ForeignTopic[]
  // 보도자료함 추천 탭에 넣을 분야 (의료·복지 / 해운·물류·무역 / 교육)
  pressFields: PressField[]
  // 보도자료함 "맞춤 자료" 그룹 (1~4단계): 그룹마다 키워드 하나당 최신 N건 (기본 10·5·3·1). 하나도 안 정했으면 예전 추천 방식
  pressTiers?: PressTier[]
  // 보도자료함 "전체" 탭에서 편집장이 직접 골라 추천에 넣은 출처 (press-sources 의 key)
  pressSources?: string[]
  // 홈 포토뉴스 띠 색 (없으면 매체 대표색). 예: 로고 속 청색 #002F7A
  photoColor?: string
  // 홈 주요뉴스를 분류(카테고리) 순서대로 채운다: 분류마다 가장 최근 기사 1건씩 (없으면 편집판에서 고른 기사·최신 기사 방식)
  majorCategories?: string[]
  // 카카오톡·페이스북 등에 링크를 올릴 때 나오는 대표 이미지 (1200×630 PNG/JPG)
  ogImage?: string
  // 브라우저 탭 아이콘 (편집장이 올린 정사각형 이미지. 없으면 로고)
  iconUrl?: string
  // IM 뉴스룸 체험용 신문 (trial.sql) — 홈페이지 맨 위에 체험판 안내 띠
  trial?: boolean
  // 요금제 (DB 매체만). 베이직도 구독 칸은 보이지만 뉴스레터 발송은 스탠다드부터
  plan?: string | null
  // 홈페이지 언어: ko(기본) / en(영문 매체 — 메뉴·날짜·안내 문구가 영어, lib/site-text.tsx)
  lang?: SiteLang
  // 영어 번역판: 켜 둔 매체는 홈페이지 위에 "한글 | English" 버튼이 생긴다 (supabase/article-translations.sql). viewLang 은 영어판으로 보는 중일 때만 'en'
  translate?: TranslateConfig
  viewLang?: ViewLang
  // 영문 홈페이지의 날짜·시각 시간대 (IANA 이름, 없으면 미국 동부)
  timeZone?: string
  // 기사 댓글 (독자 로그인 + 승인 후 공개, comments.sql). 기본 꺼짐
  commentsOn?: boolean
  // 댓글 방식: login(독자 로그인, 기본) / guest(닉네임·비밀번호·그림 문자)
  commentsKind?: 'guest' | 'login'
  // 사진 비율이 칸과 안 맞을 때 남는 자리: gray(기본) / white / blur(같은 사진을 흐리게 깔기)
  thumbFill?: 'gray' | 'white' | 'blur'
  statsBoard?: StatsBoard
  // AI 활용 표시: 켜면 AI 초안 기사 본문 끝에 문구를 붙인다 (lib/ai-notice.ts)
  aiNotice?: { on: boolean; text?: string }
  // AI 크롤러: allow(기본, 안 막음) / answer(학습용 수집만 막음) / block(AI 봇 모두) — robots.txt (lib/ai-crawlers.ts)
  aiBots?: AiBotMode
}

export type SiteLang = 'ko' | 'en'

// 보도자료함 맞춤 자료: 4개 그룹. 그룹마다 담은 키워드·출처(예: 경기도 > 하남시) 하나당 가져올 최신 건수 (기본 10·5·3·1)
//   출처는 "전체" 탭 출처 고르기에서, 키워드는 맞춤 탭의 그룹 설정에서 담는다
export type PressTier = { keywords: string[]; sources: string[]; limit: number }
export const PRESS_TIER_DEFAULTS = [10, 5, 3, 1]
export const PRESS_TIER_MAX_KEYWORDS = 12
export const PRESS_TIER_MAX_SOURCES = 70
export const PRESS_TIER_MAX_LIMIT = 30
export function cleanPressTiers(v: unknown): PressTier[] {
  const arr = Array.isArray(v) ? v : []
  const known = new Set([...PRESS_SOURCES.map((x) => x.key), 'email', 'manual'])
  const seenKw = new Set<string>()   // 같은 키워드·출처는 앞 그룹에만 둔다
  const seenSrc = new Set<string>()
  return PRESS_TIER_DEFAULTS.map((def, i) => {
    const g = (arr[i] ?? {}) as { keywords?: unknown; sources?: unknown; limit?: unknown }
    const keywords = (Array.isArray(g.keywords) ? g.keywords : [])
      .map((k) => String(k ?? '').replace(/[,()*%\\"]/g, '').trim().slice(0, 30))
      .filter((k) => { if (!k || seenKw.has(k)) return false; seenKw.add(k); return true })
      .slice(0, PRESS_TIER_MAX_KEYWORDS)
    const sources = (Array.isArray(g.sources) ? g.sources : [])
      .map((k) => String(k ?? ''))
      .filter((k) => { if (!known.has(k) || seenSrc.has(k)) return false; seenSrc.add(k); return true })
      .slice(0, PRESS_TIER_MAX_SOURCES)
    const n = Math.round(Number(g.limit))
    return { keywords, sources, limit: Number.isFinite(n) && n >= 1 ? Math.min(n, PRESS_TIER_MAX_LIMIT) : def }
  })
}
export const hasPressTiers = (t?: PressTier[] | null) => !!t?.some((g) => g.keywords.length || g.sources.length)

// public/sites/<폴더>/og.png 가 있는 매체: 로고가 이 폴더에 있으면 대표 이미지도 자동으로 쓴다
const OG_DIRS = ['thecaretimes', 'shippingtimes', 'israeltoday']
export function defaultOgImage(logo?: string) {
  const dir = logo?.match(/^\/sites\/([a-z0-9-]+)\//)?.[1]
  return dir && OG_DIRS.includes(dir) ? `/sites/${dir}/og.png` : undefined
}

// 브라우저 탭 아이콘: 매체 로고를 정사각형으로 맞춘 PNG (app/site-favicon.png, 구글은 정사각형만 쓴다)
//   로고가 없으면 매체 이름 첫 글자 아이콘 (app/site-icon.svg)
//   편집장이 탭 아이콘을 따로 올렸으면 그 이미지를 쓴다 (주소가 바뀌면 브라우저가 새 아이콘을 받도록 ?v= 를 붙인다)
export const siteIcon = (site: SiteConfig) =>
  site.iconUrl ? `/site-favicon.png?v=${[...site.iconUrl].reduce((h, c) => (h * 31 + c.charCodeAt(0)) >>> 0, 7).toString(36)}`
  // 이름까지 들어 있는 가로로 긴 로고(로고 이미지만 모드)는 정사각형 안에서 너무 작아 흰 네모로 보이므로, 아이콘을 올리기 전에는 매체 이름 첫 글자 아이콘을 쓴다
  : site.logoMark && site.logoMode !== 'full' ? '/site-favicon.png' : '/site-icon.svg'

export const SITES: SiteConfig[] = [
  {
    key: 'thecaretimes',
    // 첫 번째가 대표 도메인 (DB outlets.domain과 같아야 기사를 찾는다)
    domains: ['thecaretimes.net', 'www.thecaretimes.net'],
    indexable: false,
    name: '더케어타임즈',
    nameEn: 'THE CARE TIMES',
    slogan: '세상을 더 깊이, 사람을 더 가까이',
    sloganEn: 'NEWS FOR A BETTER TOMORROW',
    description: '보건·복지, 병원·의료, 요양·시니어케어, 돌봄산업 전문 인터넷신문',
    specialtyTitle: '케어 전문뉴스',
    logoMark: '/sites/thecaretimes/logo-mark.png',
    ogImage: '/sites/thecaretimes/og.png',
    colors: { brand: '#02472F', brandDark: '#01321F', gold: '#D3A82B', goldInk: '#8C6D12' },
    sections: [
      { slug: 'politics', name: '정치' },
      { slug: 'economy', name: '경제' },
      { slug: 'society', name: '사회' },
      { slug: 'culture', name: '문화' },
      { slug: 'health-welfare', name: '보건·복지', description: '보건·복지 분야 전문 소식', specialty: true },
      { slug: 'medical', name: '병원·의료', description: '병원·의료기관 관련 정보', specialty: true },
      { slug: 'senior-care', name: '요양·시니어케어', description: '요양병원·요양시설·시니어케어', specialty: true },
      { slug: 'care-industry', name: '돌봄산업', description: '복지·돌봄산업 관련 소식', specialty: true },
    ],
    pressFields: ['medical'],
    pressKeywords: [
      '요양', '돌봄', '간병', '복지', '노인', '어르신', '시니어', '실버', '치매', '장애', '재활',
      '병원', '의료', '의원', '의사', '간호', '환자', '건강', '보건', '질병', '감염', '백신',
      '제약', '의약', '의료기기', '헬스케어', '건강보험', '장기요양', '호스피스', '임종',
    ],
    legal: {
      company: '더케어타임즈',
      ceo: '김경석',
      publisher: '김경석',
      editor: '김경석',
      youthOfficer: '김경석',
      registrationNo: '경기, 아53782',
      registeredAt: '2023.09.04',
      bizNo: '779-14-02872',
      postcode: '16566',
      address: '경기도 수원시 권선구 경수대로352번길 30, B1층 (권선동)',
      phone: '010-2280-9089',
      email: 'thecaretimes@gmail.com',
    },
  },
]

export function resolveSite(host: string | null | undefined): SiteConfig {
  const h = (host ?? '').split(':')[0].toLowerCase()
  return SITES.find((s) => s.domains.includes(h)) ?? SITES[0]
}

export function findSection(site: SiteConfig, slug: string) {
  return site.sections.find((s) => s.slug === slug)
}

// 1차 메뉴 (상위 섹션이 없거나, 상위 섹션이 사라진 2차 메뉴)
export function topSections(site: SiteConfig) {
  const slugs = new Set(site.sections.map((s) => s.slug))
  return site.sections.filter((s) => !s.parent || !slugs.has(s.parent))
}

// 메뉴 구분선: 카테고리 관리에서 정했으면 그 자리, 아니면 전문 섹션이 시작되는 자리 (category-dividers.sql)
export function dividerBefore(tops: SectionConfig[], i: number) {
  if (tops.some((t) => t.divider !== undefined)) return !!tops[i].divider
  return !!tops[i].specialty && !tops[i - 1]?.specialty
}

export function childSections(site: SiteConfig, slug: string) {
  return site.sections.filter((s) => s.parent === slug)
}

// 섹션 + 그 아래 2차 메뉴 slug (섹션 기사 목록·홈 띠는 하위 메뉴 기사까지 함께 보여준다)
export function sectionFamily(site: SiteConfig, slug: string) {
  return [slug, ...childSections(site, slug).map((s) => s.slug)]
}

// ───────── DB 설정 → 사이트 ─────────

export type OutletSiteSettings = {
  nameEn?: string
  slogan?: string
  sloganEn?: string
  description?: string
  specialtyTitle?: string
  indexWidget?: boolean
  naverVerification?: string
  googleVerification?: string
  // 빙 웹마스터 도구 확인 코드 (미국 등 영문 매체: 빙·코파일럿·덕덕고 검색)
  bingVerification?: string
  // 다음 웹마스터도구 인증 줄 (#DaumWebMasterTool:…:…) — robots.txt 맨 위에 넣는다
  daumVerification?: string
  logoUrl?: string
  logoMode?: LogoMode
  logoSize?: LogoSize
  colors?: { brand?: string; accent?: string }
  indexable?: boolean
  // 오픈 준비 중 (신규 매체는 켜진 채로 만든다. 꺼야 방문자에게 홈페이지가 열린다. 없으면 열린 매체)
  comingSoon?: boolean
  openAt?: string
  openTz?: string
  // 홈페이지 위쪽 '편집국 로그인' 링크를 숨긴다 (고객이 원하는 매체만. 편집국 주소로는 그대로 로그인한다)
  hideLogin?: boolean
  logoStrip?: LogoStrip
  headerBanners?: HeaderBanners
  socials?: SocialLink[]
  // SNS 줄 앞에 붙는 제목 (비우면 "공식 SNS")
  socialsTitle?: string
  shorts?: ShortsSettings
  // 구글 '선호하는 소스' 버튼 (구글이 이 매체를 아직 모르면 '결과 없음'이 나오므로 운영팀이 확인한 뒤에만 켠다)
  googlePreferred?: boolean
  adSlots?: AdSlotSettings
  pressKeywords?: string
  legal?: Partial<SiteLegal>
  homeLayout?: HomeLayout
  bands?: HomeBand[]
  shopUrl?: string
  pressForeign?: boolean
  // 받을 해외 언론 묶음 (없고 pressForeign 이 켜져 있으면 예전처럼 이스라엘 언론)
  pressForeignTopics?: ForeignTopic[]
  // 보도자료 추천 분야 (없으면 추천 키워드로 짐작)
  pressFields?: PressField[]
  // 보도자료함 맞춤 자료 그룹 (outlet_press_tiers_save 로만 저장 — supabase/press-tiers.sql)
  pressTiers?: PressTier[]
  // 편집장이 보도자료함에서 직접 골라 추천에 넣은 출처
  pressSources?: string[]
  photoColor?: string
  majorCategories?: string[]
  ogImage?: string
  iconUrl?: string
  trial?: boolean
  lang?: SiteLang
  translate?: TranslateConfig
  // 영문 홈페이지의 날짜·시각 시간대 (IANA 이름, 없으면 미국 동부)
  timeZone?: string
  commentsOn?: boolean
  // 새 댓글 처리: review(승인 후 공개, 기본) / open(먼저 공개하고 나중에 검토. 자동 검사에 걸린 것은 승인 대기)
  commentsMode?: 'review' | 'open'
  commentsKind?: 'guest' | 'login'
  thumbFill?: 'gray' | 'white' | 'blur'
  // 편집국(관리 화면) 기본 언어: 개인이 내 정보에서 고르지 않았을 때 쓴다 (없으면 한국어)
  cmsLang?: 'ko' | 'en'
  statsBoard?: StatsBoard
  // AI 활용 표시: 켜면 AI 초안 기사 본문 끝에 문구를 붙인다 (lib/ai-notice.ts)
  aiNotice?: { on: boolean; text?: string }
  aiBots?: AiBotMode
}

// 번역판 설정: langs 에 'en'(영어)·'ja'(일본어)·'zh'(중국어)를 넣으면 번역·언어 버튼이 켜진다.
//   name·description·sections 는 영어판에서 보이는 매체 이름·소개·섹션 이름, 일본어·중국어판 것은 i18n.ja / i18n.zh 에 같은 모양으로 둔다
export const VIEW_LANGS = ['en', 'ja', 'zh'] as const
export type ViewLang = (typeof VIEW_LANGS)[number]
export const VIEW_LANG_LABEL: Record<ViewLang, string> = { en: 'English', ja: '日本語', zh: '中文' }
export const parseViewLang = (v: unknown): ViewLang | null => (VIEW_LANGS as readonly string[]).includes(v as string) ? (v as ViewLang) : null
type LangNames = { name?: string; description?: string; sections?: Record<string, string> }
export type TranslateConfig = { langs: ViewLang[]; i18n?: Partial<Record<'ja' | 'zh', LangNames>> } & LangNames
function cleanNames(t: LangNames | undefined): LangNames {
  const sections: Record<string, string> = {}
  for (const [k, n] of Object.entries(t?.sections ?? {})) if (typeof n === 'string' && n.trim()) sections[k] = n.trim().slice(0, 80)
  return { name: typeof t?.name === 'string' ? t.name.slice(0, 80) : undefined, description: typeof t?.description === 'string' ? t.description.slice(0, 400) : undefined, sections }
}
export function cleanTranslate(v: unknown): TranslateConfig | undefined {
  if (!v || typeof v !== 'object') return undefined
  const t = v as Partial<TranslateConfig>
  const langs = VIEW_LANGS.filter((l) => Array.isArray(t.langs) && (t.langs as string[]).includes(l))
  if (!langs.length) return undefined
  const i18n: TranslateConfig['i18n'] = {}
  for (const l of ['ja', 'zh'] as const) if (t.i18n?.[l]) i18n[l] = cleanNames(t.i18n[l])
  return { langs, ...cleanNames(t), i18n }
}
// 번역판으로 볼 때의 매체 설정 (메뉴·날짜·안내 문구는 lang 'en' 이 영어로 바꿔 준다 — 일본어·중국어판도 메뉴는 영어)
export function englishView(site: SiteConfig, lang: ViewLang = 'en'): SiteConfig {
  const base = site.translate
  if (!base || !base.langs.includes(lang)) return site
  const tr: LangNames = lang === 'en' ? base : (base.i18n?.[lang] ?? {})
  return {
    ...site,
    lang: 'en',
    viewLang: lang,
    name: tr.name || (lang === 'en' ? site.nameEn : undefined) || site.name,
    slogan: lang === 'en' ? site.sloganEn || site.slogan : site.slogan,
    description: tr.description || site.description,
    specialtyTitle: lang === 'en' ? 'In Focus' : site.specialtyTitle,
    timeZone: site.timeZone ?? 'Asia/Seoul',
    sections: site.sections.map((s) => ({ ...s, name: tr.sections?.[s.slug] ?? s.name, description: undefined })),
  }
}

export type OutletRow = { id: string; name: string; domain: string | null; site?: OutletSiteSettings | null; created_at?: string | null }
export type CategoryRow = { slug: string; name: string; sort_order?: number | null; specialty?: boolean | null; description?: string | null; parent_slug?: string | null; divider_before?: boolean | null }

const HEX = /^#[0-9a-f]{6}$/i
export const DEFAULT_COLORS = { brand: '#1F3A5F', accent: '#C9A227' }

// 대표색에서 진한 색, 보조색에서 글자용 진한 색을 자동으로 만든다
export function shade(hex: string, amount: number) {
  const n = parseInt(hex.slice(1), 16)
  const f = (c: number) => Math.max(0, Math.min(255, Math.round(c * (1 - amount))))
  const r = f(n >> 16), g = f((n >> 8) & 255), b = f(n & 255)
  return `#${((r << 16) | (g << 8) | b).toString(16).padStart(6, '0')}`
}

// 받을 해외 언론 묶음 (예전 설정: '해외 언론 자료 받기'만 켠 매체는 이스라엘 언론)
export function foreignTopics(s: Pick<OutletSiteSettings, 'pressForeign' | 'pressForeignTopics'>): ForeignTopic[] {
  if (Array.isArray(s.pressForeignTopics)) return FOREIGN_TOPICS.map((t) => t.key).filter((k) => s.pressForeignTopics!.includes(k))
  return s.pressForeign ? ['israel'] : []
}

// 편집장이 고른 추천 출처: 모르는 key 는 버린다
export function cleanPressSources(v: unknown): string[] {
  if (!Array.isArray(v)) return []
  const known = new Set(PRESS_SOURCES.map((x) => x.key))
  return Array.from(new Set(v.filter((k): k is string => typeof k === 'string' && known.has(k))))
}

// 보도자료 추천 분야: 매체 설정에서 고른 것, 아직 안 골랐으면 추천 키워드에 분야 단어가 있는지로 짐작한다
export function pressFields(s: Pick<OutletSiteSettings, 'pressFields'>, keywords: string[]): PressField[] {
  if (Array.isArray(s.pressFields)) return PRESS_FIELDS.map((f) => f.key).filter((k) => s.pressFields!.includes(k))
  // 분야 단어가 2개 이상 들어 있어야 그 분야로 본다 (교육 매체 키워드의 '돌봄' 하나로 의료·복지가 되지 않게)
  return PRESS_FIELDS.filter((f) => f.words.filter((w) => keywords.some((k) => k.includes(w))).length >= 2).map((f) => f.key)
}

export const EMPTY_LEGAL: SiteLegal = {
  company: '', ceo: '', publisher: '', editor: '', youthOfficer: '', registrationNo: '', registeredAt: '',
  bizNo: '', postcode: '', address: '', phone: '', email: '',
}

export function buildSite(o: OutletRow, cats: CategoryRow[], preview = false): SiteConfig {
  const s = o.site ?? {}
  // DB 설정이 아직 비어 있으면 코드에 있던 설정(더케어타임즈)을 쓴다
  const code = SITES.find((x) => o.domain && x.domains.includes(o.domain))
  const brand = HEX.test(s.colors?.brand ?? '') ? s.colors!.brand! : code?.colors.brand ?? DEFAULT_COLORS.brand
  const accent = HEX.test(s.colors?.accent ?? '') ? s.colors!.accent! : code?.colors.gold ?? DEFAULT_COLORS.accent
  const sections = cats.length
    ? [...cats].sort((a, b) => (a.sort_order ?? 0) - (b.sort_order ?? 0)).map((c) => {
        // outlet-sites.sql 전에는 전문 섹션 표시가 없으므로 코드 설정에서 빌려온다
        const old = code?.sections.find((x) => x.slug === c.slug)
        return {
          slug: c.slug,
          name: c.name,
          specialty: c.specialty ?? old?.specialty ?? false,
          description: c.description ?? old?.description ?? undefined,
          parent: c.parent_slug || undefined,
          divider: typeof c.divider_before === 'boolean' ? c.divider_before : undefined,
        }
      })
    : code?.sections ?? []
  const keywords = s.pressKeywords !== undefined
    ? s.pressKeywords.split(/[,\n]/).map((k) => k.trim()).filter(Boolean)
    : code?.pressKeywords ?? []

  return {
    key: o.id,
    outletId: o.id,
    plan: (o as { plan?: string | null }).plan ?? null,
    preview,
    domains: o.domain ? [o.domain, `www.${o.domain}`] : [],
    createdAt: o.created_at ?? undefined,
    comingSoon: s.comingSoon === true,
    openAt: s.openAt,
    openTz: s.openTz,
    openIndexable: s.indexable ?? code?.indexable ?? false,
    logoStrip: cleanLogoStrip(s.logoStrip),
    hideLogin: s.hideLogin === true,
    headerBanners: cleanHeaderBanners(s.headerBanners),
    socials: cleanSocials(s.socials),
    socialsTitle: cleanSocialsTitle(s.socialsTitle),
    shorts: cleanShorts(s.shorts),
    googlePreferred: s.googlePreferred === true,
    adSlots: cleanAdSlots(s.adSlots),
    // 오픈 준비 중에는 검색 노출을 켜 두었어도 수집하지 않는다
    indexable: s.comingSoon === true ? false : (s.indexable ?? code?.indexable ?? false),
    name: o.name,
    nameEn: s.nameEn ?? code?.nameEn ?? '',
    slogan: s.slogan ?? code?.slogan ?? '',
    sloganEn: s.sloganEn ?? code?.sloganEn ?? '',
    description: s.description ?? code?.description ?? (s.lang === 'en' ? `${o.name} — news and analysis` : `${o.name} 인터넷신문`),
    specialtyTitle: s.specialtyTitle || code?.specialtyTitle || (s.lang === 'en' ? 'In Focus' : '전문뉴스'),
    indexWidget: !!s.indexWidget,
    verification: { naver: s.naverVerification || undefined, google: s.googleVerification || undefined, bing: s.bingVerification || undefined, daum: s.daumVerification || undefined },
    logoMark: s.logoUrl ?? code?.logoMark ?? '',
    logoMode: s.logoMode ?? (s.logoUrl || code?.logoMark ? 'mark' : 'text'),
    logoSize: s.logoSize === 'large' || s.logoSize === 'xlarge' ? s.logoSize : 'normal',
    colors: { brand, brandDark: shade(brand, 0.3), gold: accent, goldInk: shade(accent, 0.35) },
    sections,
    pressKeywords: keywords,
    legal: { ...EMPTY_LEGAL, ...(code?.legal ?? {}), ...(s.legal ?? {}) },
    homeLayout: parseHomeLayout(s.homeLayout),
    // 섹션 띠 배치인데 띠를 따로 정하지 않았으면 섹션 순서대로 자동으로 만든다
    bands: Array.isArray(s.bands) && s.bands.length
      ? s.bands.filter((b) => b && typeof b.slug === 'string')
      : parseHomeLayout(s.homeLayout) === 'bands' ? defaultBands(sections) : undefined,
    autoBands: !(Array.isArray(s.bands) && s.bands.length) && parseHomeLayout(s.homeLayout) === 'bands',
    shopUrl: typeof s.shopUrl === 'string' && /^https?:\/\//.test(s.shopUrl) ? s.shopUrl : undefined,
    ...(() => {
      const topics = foreignTopics(s)
      return { pressForeign: topics.length > 0, pressForeignTopics: topics }
    })(),
    pressFields: pressFields(s, keywords),
    pressTiers: cleanPressTiers(s.pressTiers),
    pressSources: cleanPressSources(s.pressSources),
    photoColor: typeof s.photoColor === 'string' && /^#[0-9a-f]{6}$/i.test(s.photoColor) ? s.photoColor : undefined,
    majorCategories: Array.isArray(s.majorCategories)
      ? s.majorCategories.filter((x): x is string => typeof x === 'string' && /^[a-z0-9-]{1,60}$/.test(x)).slice(0, 12)
      : undefined,
    ogImage: (typeof s.ogImage === 'string' && s.ogImage) || defaultOgImage(s.logoUrl ?? code?.logoMark),
    iconUrl: (typeof s.iconUrl === 'string' && s.iconUrl) || undefined,
    trial: s.trial === true,
    lang: s.lang === 'en' ? 'en' : 'ko',
    translate: cleanTranslate(s.translate),
    timeZone: isOpenZone(s.timeZone) ? s.timeZone : undefined,
    commentsOn: s.commentsOn === true,
    commentsKind: s.commentsKind === 'guest' ? 'guest' : 'login',
    thumbFill: s.thumbFill === 'white' || s.thumbFill === 'blur' ? s.thumbFill : 'gray',
    statsBoard: cleanStats(s.statsBoard),
    aiBots: parseAiBotMode(s.aiBots),
  }
}

// 섹션 띠 자동 구성: 첫 띠는 속보+많이 본 뉴스, 이어서 큰 기사형·사진 4칸형을 번갈아 (최대 8개)
export function defaultBands(sections: SectionConfig[]): HomeBand[] {
  const slugs = new Set(sections.map((s) => s.slug))
  return sections
    .filter((s) => !s.parent || !slugs.has(s.parent))
    .slice(0, 8)
    .map((s, i) => ({ slug: s.slug, style: i === 0 ? 'brief' : i % 2 === 1 ? 'news' : 'grid' }))
}

// 미리보기용: 저장된 설정과 상관없이 다른 홈 배치로 바꿔 본다 (아직 안 만든 배치·모르는 값은 그대로)
export function withLayout(site: SiteConfig, key: string | null | undefined): SiteConfig {
  const l = parseHomeLayout(key)
  if (!key || l !== key) return site
  const auto = l === 'bands' && (!site.bands?.length || !!site.autoBands)
  return { ...site, homeLayout: l, bands: auto ? defaultBands(site.sections) : site.bands, autoBands: auto }
}

// 숫자 판: 이름·숫자가 있는 줄만, 최대 8줄
export function cleanStats(b: StatsBoard | undefined | null): StatsBoard | undefined {
  if (!b || typeof b !== 'object' || !Array.isArray(b.items)) return undefined
  const str = (v: unknown, n: number) => (typeof v === 'string' ? v.trim().slice(0, n) : '')
  const items = b.items
    .map((x) => ({ label: str(x?.label, 40), value: str(x?.value, 30), note: str(x?.note, 80) || undefined, source: str(x?.source, 80) || undefined, url: /^https?:\/\/\S+$/.test(str(x?.url, 300)) ? str(x?.url, 300) : undefined }))
    .filter((x) => x.label && x.value)
    .slice(0, 8)
  return items.length ? { title: str(b.title, 30) || '숫자로 보는 현황', items, footnote: str(b.footnote, 200) || undefined } : undefined
}

// 예약 오픈 시각이 지났는가 (지났으면 오픈 준비 중 스위치가 켜져 있어도 열린 매체로 본다)
export const openTimePassed = (s: { openAt?: string | null }, now = Date.now()) => !!s.openAt && Number.isFinite(Date.parse(s.openAt)) && now >= Date.parse(s.openAt)
// 지금 "오픈 준비 중"인가: 스위치가 켜져 있고 예약 시각이 아직 안 왔을 때
export const isPrepNow = (s: { comingSoon?: boolean | null; openAt?: string | null }, now = Date.now()) => s.comingSoon === true && !openTimePassed(s, now)
// 요청이 올 때마다 적용: 예약 시각이 지난 매체는 안내 화면을 풀고, 저장해 둔 검색 노출 설정을 켠다 (매체 설정 캐시 5분과 상관없이 정확한 시각에 열린다)
export function applyOpenSchedule<T extends { comingSoon?: boolean; openAt?: string; openIndexable?: boolean; indexable?: boolean; softPreview?: boolean }>(site: T, now = Date.now()): T {
  if (!site.comingSoon || site.softPreview || !openTimePassed(site, now)) return site
  return { ...site, comingSoon: false, indexable: site.openIndexable ?? false }
}

import { cleanAdSlots, type AdSlotSettings } from './ad-slot-settings'

// 홈페이지 맨 아래 로고 띠 (협력·후원·제휴 기관 로고가 오른쪽에서 왼쪽으로 흐른다)
export type LogoItem = { name: string; img: string; url?: string }
// 홈 중간의 "기관 로고 블록": 로고를 큼직한 상자로 가지런히 늘어놓는다 (한 줄에 3·4·5개). 홈 편집판 자료(home_layouts.layout.logoBlock)에 저장한다
export type LogoBlock = { title?: string; cols?: 3 | 4 | 5; items: LogoItem[] }
export type LogoStrip = { title?: string; speed?: 'slow' | 'normal' | 'fast'; size?: 'large'; items: LogoItem[] }
const STRIP_IMG_OK = (u: string) => u.startsWith('/sites/') || (!!process.env.NEXT_PUBLIC_SUPABASE_URL && u.startsWith(`${process.env.NEXT_PUBLIC_SUPABASE_URL}/storage/v1/object/public/`))
// 저장·표시 전에 걸러낸다: 로고 이미지는 이 서비스에 올린 것만, 링크는 http(s)만, 최대 40개
const cleanLogoItems = (list: unknown): LogoItem[] => (Array.isArray(list) ? list : [])
  .map((x) => ({
    name: String(x?.name ?? '').trim().slice(0, 40),
    img: String(x?.img ?? '').trim().slice(0, 500),
    url: /^https?:\/\/\S+$/.test(String(x?.url ?? '').trim()) ? String(x.url).trim().slice(0, 300) : undefined,
  }))
  .filter((x) => x.img && STRIP_IMG_OK(x.img))
  .slice(0, 40)
export function cleanLogoStrip(v: unknown): LogoStrip | undefined {
  const o = (v ?? {}) as Partial<LogoStrip>
  const items = cleanLogoItems(o.items)
  if (!items.length) return undefined
  return { title: String(o.title ?? '').trim().slice(0, 30) || undefined, speed: o.speed === 'slow' || o.speed === 'fast' ? o.speed : undefined, size: o.size === 'large' ? 'large' : undefined, items }
}
// 홈페이지 쇼츠 구역: 유튜브 채널(UC로 시작하는 24자 ID)의 쇼츠를 최신순으로 count개 (3~30, 기본 20). 한 화면에 6개씩 보이고 화살표로 넘긴다. 유튜브가 공개 목록으로는 최근 15개까지만 줘서, 그 이상은 YOUTUBE_API_KEY 가 있어야 한다
export type ShortsSettings = { on: boolean; channelId: string; title?: string; count?: number }
export function cleanShorts(v: unknown): ShortsSettings | undefined {
  const o = (v ?? {}) as Record<string, unknown>
  const channelId = String(o.channelId ?? '').trim()
  if (!/^UC[\w-]{22}$/.test(channelId)) return undefined
  const title = String(o.title ?? '').trim().slice(0, 20)
  const n = Math.round(Number(o.count))
  return { on: o.on === true, channelId, ...(title ? { title } : {}), ...(Number.isFinite(n) && n >= 3 && n <= 30 && n !== 20 ? { count: n } : {}) }
}
// SNS 링크 줄: 종류마다 1개, 최대 8개. 주소는 https:// 만 (유튜브·인스타 등 공개 주소)
export const SOCIAL_KINDS = [
  { key: 'youtube', label: '유튜브', en: 'YouTube', example: 'https://www.youtube.com/@채널이름' },
  { key: 'instagram', label: '인스타그램', en: 'Instagram', example: 'https://www.instagram.com/계정이름' },
  { key: 'facebook', label: '페이스북', en: 'Facebook', example: 'https://www.facebook.com/페이지이름' },
  { key: 'x', label: 'X(트위터)', en: 'X', example: 'https://x.com/계정이름' },
  { key: 'threads', label: '스레드', en: 'Threads', example: 'https://www.threads.net/@계정이름' },
  { key: 'tiktok', label: '틱톡', en: 'TikTok', example: 'https://www.tiktok.com/@계정이름' },
  { key: 'naverblog', label: '네이버 블로그', en: 'Naver Blog', example: 'https://blog.naver.com/아이디' },
  { key: 'navercafe', label: '네이버 카페', en: 'Naver Cafe', example: 'https://cafe.naver.com/카페주소' },
  { key: 'kakao', label: '카카오톡 채널', en: 'KakaoTalk Channel', example: 'https://pf.kakao.com/_채널' },
  { key: 'kakaoopen', label: '카카오톡 오픈채팅', en: 'KakaoTalk Open Chat', example: 'https://open.kakao.com/o/방코드' },
] as const
export type SocialKind = (typeof SOCIAL_KINDS)[number]['key']
// text: 아이콘 오른쪽에 같이 보여 줄 글자 (예: "[ 협회 -관련링크 ]"), 비워 두면 아이콘만
export type SocialLink = { kind: SocialKind; url: string; text?: string }
export const cleanSocialsTitle = (v: unknown): string | undefined => String(v ?? '').replace(/\s+/g, ' ').trim().slice(0, 40) || undefined
export function cleanSocials(v: unknown): SocialLink[] | undefined {
  const known = new Set<string>(SOCIAL_KINDS.map((k) => k.key))
  const seen = new Set<string>()
  const out: SocialLink[] = []
  for (const x of Array.isArray(v) ? v : []) {
    const kind = String((x as { kind?: unknown })?.kind ?? '')
    const url = String((x as { url?: unknown })?.url ?? '').trim().slice(0, 300)
    if (!known.has(kind) || seen.has(kind) || !/^https:\/\/[^\s<>"']+$/i.test(url)) continue
    seen.add(kind)
    const text = String((x as { text?: unknown })?.text ?? '').replace(/\s+/g, ' ').trim().slice(0, 60)
    out.push(text ? { kind: kind as SocialKind, url, text } : { kind: kind as SocialKind, url })
    if (out.length >= 8) break
  }
  return out.length ? out : undefined
}
// 머리글 로고 양옆 기관 배너: 왼쪽·오른쪽 각 1개 (이미지는 이 서비스에 올린 것만, 링크는 http(s)만)
export type HeaderBanners = { left?: LogoItem; right?: LogoItem }
export function cleanHeaderBanners(v: unknown): HeaderBanners | undefined {
  const o = (v ?? {}) as Partial<Record<'left' | 'right', unknown>>
  const left = cleanLogoItems([o.left])[0]
  const right = cleanLogoItems([o.right])[0]
  return left || right ? { ...(left ? { left } : {}), ...(right ? { right } : {}) } : undefined
}
// 기관 로고 블록: 로고가 하나도 없으면 없는 것으로
export function cleanLogoBlock(v: unknown): LogoBlock | undefined {
  const o = (v ?? {}) as Partial<LogoBlock>
  const items = cleanLogoItems(o.items)
  if (!items.length) return undefined
  return { title: String(o.title ?? '').trim().slice(0, 30) || undefined, cols: o.cols === 3 || o.cols === 5 ? o.cols : undefined, items }
}

// 구글 "선호하는 소스" 버튼에 쓸 도메인: 진짜 도메인이 연결된 공개 매체만 (임시 주소·미리보기·오픈 준비 중이면 없음)
export function googlePreferredHost(site: Pick<SiteConfig, 'domains' | 'preview' | 'softPreview' | 'comingSoon' | 'googlePreferred'>): string | undefined {
  if (!site.googlePreferred) return undefined
  if (site.preview || site.softPreview || site.comingSoon) return undefined
  const d = (site.domains?.[0] ?? '').toLowerCase().replace(/^www\./, '')
  if (!d || !/^[a-z0-9.-]+\.[a-z]{2,}$/.test(d)) return undefined
  if (d.endsWith('.vercel.app') || d === 'localhost') return undefined
  return d
}
