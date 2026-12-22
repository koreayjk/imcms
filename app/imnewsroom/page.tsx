import type { Metadata } from 'next'
import { headers } from 'next/headers'
import Link from 'next/link'
import { ISSUER, PRODUCT, appLink, isProductHost } from '@/lib/product'
import { ANNUAL_FREE, ANNUAL_MONTHS, BETA_END_LABEL, BETA_PERIOD_LABEL, EXTRA_AI_FEE, EXTRA_OUTLET_FEES, PLANS, PRESS_MAIL_ADDON_FEE, PRESS_MAIL_TRIAL, REGULAR_AFTER_LABEL, betaDaysLeft, isBeta, planCharge, won } from '@/lib/pricing'
import ProofDemo from '@/components/product/ProofDemo'
import ApplyForm from '@/components/product/ApplyForm'
import { Browser, Phone } from '@/components/product/Devices'
import { ApprovalFlow, HomeBoardMock, MailForwardVisual, NewsletterMock, PressInboxMock, SearchMock, SupportMock, SyndicateVisual, TeamMock } from '@/components/product/Mockups'
import IndexWidget from '@/components/site/IndexWidget'
import type { IndexSeries } from '@/lib/market-index'
import { CountUp, Reveal } from '@/components/product/Motion'
import Pricing from '@/components/product/Pricing'
import { LoginHistoryMock, MfaMock } from '@/components/product/SecurityMocks'
import BrandMark from '@/components/BrandMark'
import IslandNav from '@/components/product/IslandNav'
import MoreFeatures from '@/components/product/MoreFeatures'
import { Pill } from '@/components/product/Pill'
import { HOME_LAYOUTS } from '@/lib/home-layouts'
import { PRESS_SOURCES } from '@/lib/press-sources'
import { layoutDemoUrls } from '@/lib/trial-demo'

export const dynamic = 'force-dynamic'

export async function generateMetadata(): Promise<Metadata> {
  const indexable = PRODUCT.indexable && isProductHost((await headers()).get('host'))
  const title = `${PRODUCT.name} — 기사 작성부터 발행까지, 법적 검수까지. 인터넷신문 AI 편집국`
  const description = '보도자료 자동 수집, AI 기사 초안, 기자·편집장 승인, 여러 매체 동시 송고까지. 인터넷신문을 위한 AI 편집국 클라우드.'
  return {
    title,
    description,
    openGraph: { type: 'website', siteName: PRODUCT.name, title, description, locale: 'ko_KR', images: [{ url: PRODUCT.ogImage, width: 1200, height: 630 }] },
    twitter: { card: 'summary_large_image', title, description, images: [PRODUCT.ogImage] },
    ...(indexable ? { robots: { index: true, follow: true }, alternates: { canonical: `${PRODUCT.url}/`, languages: { ko: `${PRODUCT.url}/`, en: `${PRODUCT.url}/en` } } } : {}),
    // 네이버·구글 소유 확인 (lib/product.ts)
    verification: {
      google: PRODUCT.verification.google.length ? PRODUCT.verification.google : undefined,
      other: PRODUCT.verification.naver ? { 'naver-site-verification': PRODUCT.verification.naver } : undefined,
    },
  }
}

const IMG = '/imnewsroom'

// 기사가 나가기까지의 실제 순서 — 번호가 곧 작업 순서다
const STEPS = [
  { title: '모은다', body: '보도자료를 30분마다 자동 수집. 메일로 온 자료도 자동으로(부가 서비스).', color: '#E5483A' },
  { title: '고른다', body: '매체 분야에 맞는 자료만 추천. 이미 쓴 자료는 표시.', color: '#F5A524' },
  { title: '쓴다', body: 'AI가 원문 사실만으로 기사체 초안과 확인 메모 작성.', color: '#8B5CF6' },
  { title: '확인한다', body: '기자가 다듬고, 편집장이 승인해 발행.', color: '#3B82F6' },
  { title: '내보낸다', body: '홈 편집판에 배치하고 다른 매체에도 한 번에 송고.', color: '#10B981' },
]

type Icon = keyof typeof ICONS
const ICONS = {
  inbox: <path d="M3 13h5l1.5 3h5L16 13h5M5.5 5h13L21 13v5a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-5l2.5-8Z" />,
  spark: <path d="M12 3v4M12 17v4M3 12h4M17 12h4M6 6l2.5 2.5M15.5 15.5 18 18M6 18l2.5-2.5M15.5 8.5 18 6" />,
  share: <><circle cx="6" cy="12" r="2.5" /><circle cx="18" cy="6" r="2.5" /><circle cx="18" cy="18" r="2.5" /><path d="m8.2 10.8 7.6-3.6M8.2 13.2l7.6 3.6" /></>,
  layout: <><rect x="3" y="4" width="18" height="16" rx="2" /><path d="M3 10h18M10 10v10" /></>,
  check: <><path d="M9 12l2 2 4-4" /><circle cx="12" cy="12" r="9" /></>,
  phone: <><rect x="7" y="2.5" width="10" height="19" rx="2.5" /><path d="M11 18.5h2" /></>,
  search: <><circle cx="11" cy="11" r="6.5" /><path d="m20 20-4.2-4.2" /></>,
  users: <><circle cx="9" cy="8" r="3.5" /><path d="M2.5 20a6.5 6.5 0 0 1 13 0M16 4.5a3.5 3.5 0 0 1 0 7M21.5 20a6.5 6.5 0 0 0-4-6" /></>,
  photo: <><rect x="3" y="5" width="18" height="14" rx="2" /><circle cx="8.5" cy="10" r="1.5" /><path d="m21 16-5-5-8 8" /></>,
  cloud: <path d="M7 18a4.5 4.5 0 0 1-.5-9 6 6 0 0 1 11.5 1.5A3.8 3.8 0 0 1 17.5 18H7Z" />,
  mail: <><rect x="3" y="5" width="18" height="14" rx="2" /><path d="m3.5 6.5 8.5 6 8.5-6" /></>,
  headset: <><path d="M4 14v-2a8 8 0 0 1 16 0v2" /><rect x="3" y="13" width="4" height="6" rx="1.5" /><rect x="17" y="13" width="4" height="6" rx="1.5" /></>,
  receipt: <path d="M6 3h12v18l-3-2-3 2-3-2-3 2V3ZM9 8h6M9 12h6" />,
  pen: <path d="M4 20h4L19 9l-4-4L4 16v4ZM13.5 6.5l4 4" />,
  clock: <><circle cx="12" cy="12" r="9" /><path d="M12 7v5l3 2" /></>,
  doc: <><path d="M6 3h8l4 4v14H6V3Z" /><path d="M14 3v4h4M9 12h6M9 16h6" /></>,
  chart: <path d="M4 19h16M6 16l4-5 3 3 5-7" />,
  history: <path d="M3.5 12a8.5 8.5 0 1 0 2.5-6M3.5 4v4h4M12 8v4.5l3 2" />,
  shield: <path d="M12 3 4 6v6c0 4.5 3.4 8.3 8 9 4.6-.7 8-4.5 8-9V6l-8-3Z" />,
  link: <path d="M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1" />,
  scale: <path d="M12 4v16M7 20h10M4 8h16M6 8l-3 6a3 3 0 0 0 6 0L6 8ZM18 8l-3 6a3 3 0 0 0 6 0l-3-6Z" />,
  lock: <><rect x="4.5" y="10.5" width="15" height="10" rx="2" /><path d="M8 10.5V7.5a4 4 0 0 1 8 0v3M12 14.5v2.5" /></>,
  card: <><rect x="3" y="5.5" width="18" height="13" rx="2" /><path d="M3 10h18M7 15h4" /></>,
}

function Glyph({ name, className = '' }: { name: Icon; className?: string }) {
  return (
    <svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden>
      {ICONS[name]}
    </svg>
  )
}

const FEATURES: { icon: Icon; title: string; body: string; color: string }[] = [
  { icon: 'inbox', title: '보도자료 자동 수집', body: '뉴스와이어 14개 분야와 지자체·공공기관 게시판을 30분마다, 사진·영상까지', color: '#E5483A' },
  { icon: 'mail', title: '메일로 받은 보도자료', body: '지메일 필터로 보도자료 메일만, 첨부 사진·문서도 본문에 · 부가 서비스(프리미엄 포함)', color: '#EA4335' },
  { icon: 'spark', title: 'AI 기사 초안', body: 'Gemini 기본·Claude 선택, 원문 대조 자동 점검', color: '#8B5CF6' },
  { icon: 'scale', title: 'AI 법적 검수', body: '명예훼손·저작권·개인정보 위험 문장을 찾아 고칠 문장까지', color: '#DC2626' },
  { icon: 'layout', title: '홈페이지 모양 미리보기', body: '실제 홈페이지 화면(PC·모바일)으로 보고 제출', color: '#2563EB' },
  { icon: 'link', title: '기사 링크 바로 받기', body: '발행 전에도 저장만 하면 미리보기 링크 공유', color: '#0891B2' },
  { icon: 'photo', title: '사진 워터마크', body: '올리는 사진에 매체 이름을 자동으로', color: '#9333EA' },
  { icon: 'chart', title: 'AI 모델 비교', body: '우리 보도자료로 AI끼리 블라인드 비교·검토', color: '#7C3AED' },
  { icon: 'doc', title: '한글·워드 파일 읽기', body: '.hwp·.docx 보도자료를 올리면 본문·제목이 쏙', color: '#0EA5E9' },
  { icon: 'clock', title: '예약 발행', body: '지정한 시각에 맞춰 공개', color: '#6D28D9' },
  { icon: 'share', title: '여러 매체 함께 송고', body: '매체마다 AI가 문장을 바꿔 올리고, 원본 표시로 중복 방지', color: '#F5A524' },
  { icon: 'layout', title: '홈 편집판', body: '헤드라인·톱·주요 자리를 편집장이 직접', color: '#3B82F6' },
  { icon: 'check', title: '기자 → 편집장 승인', body: '작성중·승인신청·반려·발행 상태 관리', color: '#10B981' },
  { icon: 'users', title: '매체별 직급', body: 'A매체 편집장·B매체 기자, 상단바에서 전환', color: '#6366F1' },
  { icon: 'shield', title: '가입 → 발행인 승인', body: '가입 때 소속 매체 선택, 그 매체 발행인이 승인', color: '#0F766E' },
  { icon: 'phone', title: '휴대폰 편집국', body: '현장에서 휴대폰으로 쓰고 승인·발행', color: '#EC4899' },
  { icon: 'history', title: '자동 임시 저장·수정 이력', body: '컴퓨터가 꺼져도 쓰던 글 그대로, 발행 뒤 고친 내용은 기록·되돌리기', color: '#F97316' },
  { icon: 'chart', title: '기자별 AI 사용량', body: '매체 전체 한도 안에서 쓰고, 필요하면 편집장이 기자별로 한도 지정', color: '#65A30D' },
  { icon: 'search', title: '검색·포털 노출', body: '뉴스 사이트맵·RSS 자동, 기사별 검색 제목·공유 이미지', color: '#06B6D4' },
  { icon: 'headset', title: '고객센터 내장', body: '업무요청은 담당 매니저에게 자동 배정', color: '#14B8A6' },
  { icon: 'receipt', title: '청구서·온라인 결제', body: '국내 카드·카카오페이·네이버페이 결제, 자동결제', color: '#A855F7' },
]

// 보안: 언론사 대표가 실제로 하는 걱정에 쉬운 말로 답한다. 실제로 돌아가는 것만 적는다
//   (캡차처럼 아직 없는 것은 넣지 않는다)
const SECURITY: { icon: Icon; worry: string; title: string; body: string }[] = [
  { icon: 'phone', worry: '비밀번호가 새면?', title: '휴대폰 코드까지 확인합니다', body: '2단계 인증을 켜면 새 기기에서 로그인할 때 휴대폰 인증 앱의 6자리 코드를 한 번 더 넣습니다. 비밀번호만으로는 편집국도 자료도 열리지 않고, 발행인이 우리 언론사 전체에 필수로 정할 수 있습니다.' },
  { icon: 'users', worry: '퇴사한 기자가 기사를 지우면?', title: '버튼 하나로 출입 정지', body: '발행인이 회원 관리에서 출입을 정지하면 그 즉시 편집국과 기사를 열 수 없습니다. 기사는 기자명 그대로 남습니다. 1년 넘게 접속하지 않은 계정은 따로 모아 보여줘 한 번에 정리합니다.' },
  { icon: 'lock', worry: '다른 언론사가 우리 자료를 보면?', title: '언론사마다 따로 잠가 둡니다', body: '기사·회원·청구서 모두 우리 언론사 사람만 열 수 있습니다. 화면을 거치지 않고 직접 요청해도 다른 언론사 자료는 한 건도 나오지 않습니다.' },
  { icon: 'shield', worry: '홈페이지가 해킹돼 악성코드가 심어지면?', title: '고칠 수 있는 서버 파일이 없습니다', body: '홈페이지는 배포할 때마다 새로 만들어지고 바깥에서 파일을 바꿀 수 없습니다. 기사에는 허용된 서식만 나가서, 본문에 악성 코드를 넣어도 실행되지 않습니다.' },
  { icon: 'history', worry: '기사가 날아가면?', title: '매일 백업, 고친 내용은 기록', body: '모든 자료를 매일 자동으로 백업합니다. 발행 뒤 고친 내용은 누가 언제 바꿨는지 남고 되돌릴 수 있으며, 쓰던 글은 자동으로 임시 저장됩니다.' },
  { icon: 'check', worry: '누가 마음대로 권한을 올리면?', title: '권한은 발행인만 줍니다', body: '기자가 스스로 편집장·발행인이 될 수 없습니다. 새로 가입한 사람도 발행인이 승인해야 편집국에 들어옵니다.' },
  { icon: 'card', worry: '결제·개인정보가 새면?', title: '카드 정보는 보관하지 않습니다', body: '결제는 세계적인 결제 회사 Stripe가 처리하고 카드 번호는 Stripe만 보관합니다. 모든 접속은 암호화되고, 유출된 적 있는 비밀번호로는 가입할 수 없습니다.' },
  { icon: 'clock', worry: '누가 몰래 내 계정으로 들어오면?', title: '로그인 기록을 보고 바로 끊습니다', body: '언제·어느 기기·어느 IP로 로그인했는지 1년 동안 남습니다. 모르는 기기가 보이면 “모든 기기 로그아웃”으로 그 즉시 끊고, 발행인도 기자 계정을 대신 끊을 수 있습니다.' },
]

// 2단계 인증 사용법 (소개 페이지 보안 섹션). 순서가 있는 일이라 번호를 붙인다
const MFA_STEPS: { when: string; note: string; steps: { t: string; d: string }[] }[] = [
  {
    when: '처음 한 번', note: '1분이면 끝',
    steps: [
      { t: '휴대폰에 인증 앱 설치', d: '앱스토어·플레이스토어에서 “Google Authenticator” 또는 “Microsoft Authenticator”를 받습니다. 무료입니다.' },
      { t: '편집국 → 내 정보 → “2단계 인증 켜기”', d: '화면에 네모난 QR 코드가 나옵니다.' },
      { t: '인증 앱으로 QR 코드 찍기', d: '앱에 “IM Newsroom”이 생기고 6자리 숫자가 보입니다. 그 숫자를 화면에 넣으면 켜집니다.' },
    ],
  },
  {
    when: '로그인할 때', note: '새 기기에서만',
    steps: [
      { t: '평소처럼 이메일·비밀번호로 로그인', d: '구글 계정으로 로그인해도 같습니다.' },
      { t: '휴대폰에서 인증 앱을 열어 6자리 숫자 입력', d: '숫자는 30초마다 바뀝니다. 넣기 전에 바뀌었으면 새 숫자를 넣으면 됩니다.' },
      { t: '끝. 이 기기는 90일 동안 다시 묻지 않습니다', d: '로그아웃하거나 다른 컴퓨터·휴대폰에서 로그인할 때만 다시 묻습니다.' },
    ],
  },
]
const MFA_QA = [
  { q: '문자(SMS) 인증과 뭐가 다른가요?', a: '숫자가 휴대폰 안에서 만들어져 문자 가로채기·유심 복제로 빼낼 수 없습니다. 구글·마이크로소프트·깃허브가 쓰는 국제 표준 방식이고, 인터넷이 안 돼도(비행기 모드) 숫자가 나옵니다.' },
  { q: '휴대폰을 잃어버리면요?', a: '발행인이 회원 관리에서 “2단계 초기화”를 누르면, 다음 로그인 때 새 휴대폰으로 다시 등록합니다. 그 사이 다른 기기의 로그인은 “모든 기기 로그아웃”으로 끊어 둡니다.' },
  { q: '휴대폰을 바꾸면요?', a: '인증 앱의 “계정 옮기기(내보내기)”로 새 휴대폰에 옮기면 됩니다. 옮기기 어려우면 초기화한 뒤 다시 등록합니다. 태블릿에 하나 더 등록해 두면 더 안심입니다.' },
  { q: '꼭 켜야 하나요?', a: '기자는 선택입니다. 발행인이 우리 언론사 발행인·편집장에게 필수로 정할 수 있습니다. 모든 언론사를 관리하는 IM 뉴스룸 운영진은 모두 켜고 씁니다.' },
]

// 로그인 기록·원격 로그아웃·장기 미접속 정리
const ACCOUNT_GUARD: { t: string; d: string }[] = [
  { t: '로그인 기록', d: '언제, 어느 기기(Windows·iPhone 등), 어느 IP로 들어왔는지와 지금도 로그인돼 있는지가 내 정보에 나옵니다. 1년 동안 보관합니다.' },
  { t: '다른 기기 모두 로그아웃', d: 'PC방·공용 컴퓨터에서 로그아웃을 잊었거나 모르는 기기가 보이면 버튼 하나로 끊습니다. 끊긴 기기는 그 순간부터 기사 한 건도 열 수 없습니다.' },
  { t: '발행인이 대신 끊기', d: '기자가 휴대폰을 잃어버렸거나 퇴사하면 발행인이 회원 관리에서 그 기자의 로그인 기록을 보고, 모든 기기 로그아웃·출입 정지를 바로 합니다.' },
  { t: '1년 넘게 안 쓴 계정 정리', d: '오래 쓰지 않는 계정은 비밀번호가 새도 알아차리기 어렵습니다. 1년 이상 접속하지 않은 계정을 따로 모아 보여주고, 한 번에 출입 정지합니다.' },
]

const FAQ = [
  { q: 'AI가 쓴 기사가 그대로 홈페이지에 올라가나요?', a: '아니요. AI 초안은 항상 ‘작성중’ 상태로 저장되고, 기자가 원문과 대조해 고친 뒤에만 발행됩니다. AI가 확인이 필요하다고 본 부분은 편집 화면에 메모로 표시됩니다.' },
  { q: 'AI가 법적인 문제도 봐 주나요?', a: '네. 기사쓰기에서 “AI 검수”를 누르면 명예훼손·모욕, 개인정보·초상권, 저작권(도용), 기사형 광고 등 문제가 될 수 있는 문장을 찾아 이유와 고칠 문장을 보여 줍니다. 항목마다 바꿀지 그대로 둘지 고르면 바로 반영되고, 검수 기록은 편집장 승인 화면에도 남습니다. 참고용 점검이며 법률 자문은 아닙니다.' },
  { q: '발행 전 기사를 취재원이나 편집장에게 미리 보여줄 수 있나요?', a: '네. 저장만 하면 “기사 링크 복사”로 미리보기 링크를 받을 수 있습니다. 받은 사람은 로그인 없이 실제 홈페이지 모양으로 볼 수 있고, 검색엔진에는 노출되지 않습니다. 발행되면 같은 링크가 실제 기사로 연결됩니다.' },
  { q: '쓰다가 컴퓨터가 꺼지면 어떻게 되나요?', a: '쓰는 내용은 고칠 때마다 그 브라우저에 자동으로 임시 저장됩니다. 다시 기사쓰기를 열면 쓰던 내용이 그대로 나옵니다. “저장”을 누르면 기사목록에 들어갑니다.' },
  { q: '지금 쓰는 도메인을 그대로 쓸 수 있나요?', a: '네. 도메인을 산 곳에서 연결 주소만 바꾸면 됩니다. 저희가 설정 방법을 안내해 드립니다.' },
  { q: '기존 프로그램에 있는 기사를 옮길 수 있나요?', a: '네, 저희가 직접 옮겨 드립니다. 지금 쓰는 업체(ND소프트·미디어온 등)에 해지할 때 “기사 DB 백업과 사진 파일”을 달라고 하시면 됩니다. 받은 파일로 기사 제목·본문·기자명·발행일·섹션·사진을 옮기고, 검색엔진과 포털에 퍼져 있는 옛 기사 주소(…articleView.html?idxno=123 등)로 들어와도 새 기사로 이어지게 연결합니다. 삭제한 기사는 빼고 옮깁니다.' },
  { q: 'IM 뉴스룸을 그만 쓰게 되면 우리 자료는요?', a: '언제든 가져가실 수 있습니다. 발행인은 편집국 “매체 → 자료 내보내기”에서 기사 전체(다른 프로그램이 읽기 쉬운 표준 JSON, 엑셀용 CSV)와 사진(연도별 ZIP)을 직접 내려받을 수 있고, 해지 뒤에도 30일 동안 자료를 보관합니다. 도메인은 언론사 것이라 그대로 가져가시면 됩니다.' },
  { q: '우리 기사나 회원 정보를 다른 언론사가 볼 수 있나요?', a: '아니요. 여러 언론사가 함께 쓰는 서비스라 이 부분을 가장 먼저 설계했습니다. 화면에서 숨기는 것이 아니라 자료를 저장하는 곳에 “어느 언론사 사람이 무엇을 볼 수 있는지” 규칙을 걸어 두어, 다른 언론사 사람이 직접 요청해도 기사·회원·청구서가 한 건도 나오지 않습니다.' },
  { q: '기자가 퇴사하거나 비밀번호가 새면 어떻게 하나요?', a: '발행인이 회원 관리에서 “출입 정지”를 누르면 그 즉시 편집국과 기사를 열 수 없습니다. 자기가 쓴 기사도 고치거나 지울 수 없고, 쓴 기사는 기자명 그대로 남습니다. 비밀번호가 걱정되면 2단계 인증을 켜 두세요. 새 기기에서 로그인할 때 휴대폰 인증 앱의 6자리 코드까지 넣어야 해서 비밀번호만으로는 들어올 수 없습니다. 발행인은 우리 언론사 발행인·편집장에게 2단계 인증을 필수로 정할 수 있습니다.' },
  { q: '다른 사람이 내 계정으로 로그인했는지 알 수 있나요?', a: '네. 내 정보의 “로그인 기록”에 언제·어느 기기(Windows·iPhone 등)·어느 IP로 들어왔는지와 지금도 로그인돼 있는지가 나옵니다(1년 보관). 모르는 기기가 있으면 “다른 기기 모두 로그아웃”을 누르면 지금 쓰는 기기만 남기고 모두 바로 끊깁니다. 발행인은 회원 관리에서 우리 기자·편집장의 로그인 기록을 보고 대신 끊을 수 있고, 1년 넘게 접속하지 않은 계정은 따로 모아 한 번에 출입 정지할 수 있습니다.' },
  { q: '네이버·구글 검색 등록도 해 주나요?', a: '네. 개통할 때 운영팀이 네이버 서치어드바이저·구글 서치콘솔에 매체 주소를 등록하고, 소유 확인과 사이트맵·RSS 제출까지 대신 합니다(세팅비 포함). 구글 서치콘솔은 대표님 계정을 소유자로 추가해 검색 성적을 직접 보실 수 있습니다. 네이버 “뉴스” 탭 노출은 언론사가 직접 뉴스 검색제휴 심사를 신청해야 하며, 필요한 기술 준비(뉴스 사이트맵 등)는 되어 있습니다.' },
  { q: '서버나 프로그램을 설치해야 하나요?', a: '아니요. 웹브라우저에서 로그인해 바로 씁니다. 서버, 백업, 보안 업데이트는 저희가 관리합니다.' },
  { q: '보도자료를 자유롭게 기사로 써도 되나요?', a: '배포처 약관을 따라야 합니다. 예를 들어 뉴스와이어는 언론사가 하루 5건을 넘게 쓰려면 사전 허락이 필요합니다. 보도자료함에 오늘 사용한 건수가 표시됩니다.' },
  { q: '기자 메일로 받은 보도자료도 모을 수 있나요?', a: `네. 기자마다 전용 전달 주소가 생기고, 지메일에서 “보도자료” 메일만 그 주소로 자동 전달하도록 한 번 설정하면 됩니다. 네이버·다음 메일은 자동 전달 기능이 없어 “전달” 버튼으로 보내면 됩니다. 설정 방법은 화면에서 단계별로 안내합니다. 이 기능은 프리미엄 요금제에는 포함이고, 베이직·스탠다드는 부가 서비스(월 ${won(PRESS_MAIL_ADDON_FEE)})로, 신청 전에 메일 ${PRESS_MAIL_TRIAL}통을 무료로 써 볼 수 있습니다.` },
  { q: '문의나 수정 요청은 어떻게 하나요?', a: '편집국 화면의 “고객센터”에서 업무요청을 남기면 운영팀이 답변합니다. 따로 된 사이트에 로그인할 필요가 없고, 답변이 오면 메뉴에 숫자로 표시됩니다.' },
  { q: '기사를 정해 둔 시각에 올릴 수 있나요?', a: '네. 기사쓰기에서 발행 일시를 앞으로의 시각으로 정하면 예약 발행됩니다. 그 시각 전까지는 홈페이지에 보이지 않습니다. 비워 두거나 이미 지난 시각을 적으면 발행하는 순간의 시각으로 올라갑니다. 시간은 한국 시간 기준입니다.' },
  { q: '한 기자가 여러 매체에서 일할 수 있나요?', a: '네. 같은 그룹 안에서 여러 매체에 소속되고, 매체마다 직급을 따로 가질 수 있습니다(예: A매체 편집장, B매체 기자). 상단바에서 매체를 바꾸면 그 매체의 직급으로 바뀝니다.' },
  { q: '휴대폰으로도 기사를 쓸 수 있나요?', a: '네. 편집국 화면이 휴대폰에 맞게 바뀌어 현장에서 바로 쓰고, 편집장은 휴대폰으로 승인·발행할 수 있습니다.' },
]

// 요금 질문은 베타 기간(10월 31일까지 신청)인지에 따라 답이 바뀐다
const PRODUCT_JSONLD = JSON.stringify({
  '@context': 'https://schema.org',
  '@graph': [
    { '@type': 'WebSite', '@id': `${PRODUCT.url}/#website`, url: `${PRODUCT.url}/`, name: PRODUCT.name, alternateName: ['IM Newsroom', 'IM뉴스룸', '아이엠 뉴스룸'], inLanguage: 'ko-KR', publisher: { '@id': `${PRODUCT.url}/#organization` } },
    { '@type': 'Organization', '@id': `${PRODUCT.url}/#organization`, name: PRODUCT.name, alternateName: 'IM Newsroom', url: `${PRODUCT.url}/`, logo: `${PRODUCT.url}/brand/icon-512.png`, ...(ISSUER.contact ? { email: ISSUER.contact } : {}) },
    { '@type': 'SoftwareApplication', name: PRODUCT.name, applicationCategory: 'BusinessApplication', operatingSystem: 'Web, Android', url: `${PRODUCT.url}/`, description: '인터넷신문을 위한 AI 편집국 클라우드. 보도자료 자동 수집, AI 기사 초안, 기자·편집장 승인, 여러 매체 동시 송고.', offers: { '@type': 'Offer', price: '110000', priceCurrency: 'KRW' } },
  ],
}).replace(/</g, '\\u003c')

function pricingFaq(beta: boolean) {
  return [
    { q: '무료 체험은 어떻게 하나요?', a: '“1주일 무료 체험”에서 이름·연락처·소속 언론사만 적으면 바로 시작합니다. 카드 등록이나 결제는 없습니다. 샘플 기사가 채워진 체험용 신문에서 기자·편집장·그룹장 역할을 바꿔 가며 모든 기능을 써 볼 수 있고, 7일이 지나면 자동으로 끝납니다.' },
    ...(beta ? [{ q: '베타 반값은 언제까지인가요?', a: `IM 뉴스룸 정식 출시 전 베타 기간입니다. ${BETA_END_LABEL}까지 신청한 신문사는 ${BETA_PERIOD_LABEL} 이용료가 반값이고, ${REGULAR_AFTER_LABEL} 정상가입니다. 베타 기간에 신청하시면 세팅비도 무료입니다(개통 후 3개월 이상 이용하시는 조건이며, 3개월 안에 해지하시면 면제된 세팅비를 정산합니다). 매체 추가·AI 추가 사용 요금은 베타 기간에도 정상가입니다.` }] : []),
    { q: '요금은 얼마인가요?', a: `베이직 월 110,000원, 스탠다드 월 150,000원, 프리미엄 월 230,000원이고 따로 붙는 부가세가 없는 최종 금액입니다(미국 법인 공급). 기자 계정은 모든 요금제에서 무제한이고, AI 사용 횟수(초안·법적 검수)·저장 용량에 따라 나뉩니다.${beta ? ` 지금 베타 기간(${BETA_END_LABEL}까지)에 신청하시면 ${BETA_PERIOD_LABEL} 이용료가 반값입니다.` : ''}` },
    { q: '부가세가 붙나요? 세금계산서를 받을 수 있나요?', a: 'IM 뉴스룸은 미국 법인 IM America Group Corp(DBA IM Genesis)이 공급하는 해외 서비스라 요금에 한국 부가세가 따로 붙지 않습니다. 요금표 금액이 그대로 최종 금액입니다. 한국 세금계산서는 발행하지 않고, 편집국 고객센터에서 청구서와 결제 영수증(카드 결제 시 카드 영수증)을 드립니다. 경비 처리 방법은 거래하시는 세무사와 확인해 주세요.' },
    { q: '1년 한 번에 결제하면 할인되나요?', a: `네. 1년 요금을 한 번에 내시면 ${ANNUAL_FREE}라 12개월을 ${ANNUAL_MONTHS}개월 값으로 씁니다. 따로 계약서를 쓰지 않고 신청서에서 결제 방식만 고르시면 됩니다.${beta ? ` 베타 기간에는 12개월 중 ${BETA_PERIOD_LABEL}분을 반값으로 계산한 뒤 ${ANNUAL_FREE}를 적용합니다. 예: 지금 베이직 1년 ${won(planCharge(PLANS[0], 'annual', true)!.price)}.` : ''}` },
    { q: '세팅비는 무엇인가요?', a: `처음 개통할 때 한 번만 내는 150,000원입니다. 편집국·홈페이지 개설, 로고·색 등 맞춤 적용, 법정 표기·정책 페이지, 도메인 연결, 기존 기사·사진 옮기기와 옛 주소 연결, 네이버·구글 검색 등록 대행, 사용법 안내(고객센터 이용안내·작성 가이드)가 들어 있습니다.${beta ? ` 베타 기간(${BETA_END_LABEL}까지)에 신청하시면 세팅비는 무료입니다. 단, 개통 후 3개월 이상 이용하시는 조건이며 3개월 안에 해지하시면 면제된 세팅비를 정산합니다.` : ''}` },
    { q: '메일로 온 보도자료를 자동으로 받는 기능은 요금에 포함되나요?', a: `프리미엄 요금제에는 기본 포함이고, 베이직·스탠다드는 부가 서비스로 월 ${won(PRESS_MAIL_ADDON_FEE)}입니다. 신청하기 전에 메일 ${PRESS_MAIL_TRIAL}통을 무료로 받아 써 볼 수 있습니다. 메일로 온 보도자료를 보도자료함에 모으고, 첨부(한글·워드·PDF·텍스트) 내용을 본문에 넣고, 메일 본문과 첨부를 함께 읽어 AI가 초안을 씁니다. 뉴스와이어·정책브리핑 보도자료와 직접 올리기는 모든 요금제에서 쓸 수 있습니다.` },
    { q: '매체를 여러 개 운영할 수 있나요?', a: `네. 여러 매체 운영은 프리미엄 요금제에서 쓸 수 있습니다. 프리미엄에는 매체 2개가 포함되고, 3번째 매체부터 매체마다 월 요금이 듭니다. 추가 매체는 사양을 골라 운영합니다: 베이직 ${won(EXTRA_OUTLET_FEES.basic)}(AI 초안·법적 검수 월 300회, 뉴스레터 없음 등) · 스탠다드 ${won(EXTRA_OUTLET_FEES.standard)} · 프리미엄 ${won(EXTRA_OUTLET_FEES.premium)}입니다(포함된 1개는 베이직 사양까지 포함이라 더 높은 사양은 차액만 냅니다). 또한 그룹장 화면에서 여러 매체를 한 번에 관리하고 기사를 여러 매체에 동시에 송고할 수 있습니다. 매체가 아주 많으면 엔터프라이즈로 상담해 주세요.` },
  ]
}

const MARQUEE = ['여러 매체 한 계정', '네이버·구글 검색 등록 대행', '구글 뉴스 형식 자동', '뉴스레터 발송', '보도자료 자동 수집', '메일로 받은 보도자료', 'AI 기사 초안', 'AI 법적 검수', '홈페이지 모양 미리보기', '미리보기 링크 공유', '사진 워터마크', 'AI 모델 비교', '예약 발행', '매체별 직급', '휴대폰 편집국', '워드 파일 읽기', '업종 위젯', '고객센터 내장', '홈 편집판', '모바일 신문', '승인 흐름', '구글 로그인', '언론사별 자료 잠금', '2단계 인증', '퇴사자 출입 정지', '로그인 기록', '원격 로그아웃']

function Logo({ dark = false }: { dark?: boolean }) {
  return (
    <span className="flex items-center gap-2">
      <BrandMark size={34} className={dark ? 'ring-1 ring-white/30' : ''} />
      <span className={`text-[18px] font-extrabold tracking-[-0.02em] ${dark ? 'text-white' : ''}`}>IM 뉴스룸</span>
    </span>
  )
}

function Eyebrow({ icon, color, children }: { icon: Icon; color: string; children: React.ReactNode }) {
  return (
    <p className="inline-flex items-center gap-2 rounded-full px-3 py-1 text-[12.5px] font-semibold tracking-[0.04em]" style={{ color, backgroundColor: `${color}0D`, boxShadow: `inset 0 0 0 1px ${color}1F` }}>
      <Glyph name={icon} className="h-[15px] w-[15px]" />
      {children}
    </p>
  )
}

function Check({ children, dark = false }: { children: React.ReactNode; dark?: boolean }) {
  return (
    <li className={`flex gap-3 text-[15.5px] leading-relaxed ${dark ? 'text-[#5B616B]' : 'text-[#3B4048]'}`}>
      <span className={`mt-[3px] shrink-0 text-[14px] font-bold ${dark ? 'text-[#1D3461]' : 'text-[#16294D]'}`} aria-hidden>✓</span>
      <span>{children}</span>
    </li>
  )
}

// 전문지 맞춤 섹션의 운임지수 위젯 예시 (샘플 값, 화면에 “샘플” 표시)
const weeks = (start: string, vals: number[]) => vals.map((value, i) => ({ date: new Date(Date.parse(start) + i * 7 * 864e5).toISOString().slice(0, 10), value, sample: true }))
const DEMO_INDEX: IndexSeries = {
  scfi: weeks('2026-07-17', [1654.61, 1610.2, 1598.4, 1560.9, 1572.3, 1521.8, 1490.2, 1466.7, 1402.5, 1388.9, 1301.4, 1220.55]),
  kcci: weeks('2026-07-13', [2350.62, 2331.1, 2290.4, 2302.8, 2260.3, 2231.5, 2205.9, 2188.2, 2150.6, 2131.2, 2110.4, 2096.64]),
}

const H2 = 'text-[32px] font-extrabold leading-[1.18] tracking-[-0.04em] [text-wrap:balance] sm:text-[44px] lg:text-[48px]'

// 섹션 사이 띠: 지금 바로 1주일 무료로
function TrialStrip({ beta }: { beta: boolean }) {
  return (
    <div className="px-4 sm:px-6">
      <div className="pn-shell mx-auto max-w-[1200px]"><div className="pn-core flex flex-col items-center gap-5 px-6 py-8 text-center sm:flex-row sm:justify-between sm:px-10 sm:text-left">
        <p className="text-[18px] font-extrabold leading-snug tracking-[-0.03em] text-[#0F1115] sm:text-[21px]">
          말로 듣는 것보다 직접 써 보는 게 빠릅니다.
          <span className="block text-[14.5px] font-medium text-[#5B616B]">{beta ? <>첫 1주일은 무료, <b className="font-semibold text-[#C2410C]">{BETA_END_LABEL}까지 가입하면 {BETA_PERIOD_LABEL} 반값</b></> : '첫 1주일은 무료로 모든 기능을 써 보세요'}</span>
        </p>
        <Pill href={appLink('/trial')} className="shrink-0">1주일 무료 체험 시작</Pill>
      </div></div>
    </div>
  )
}

// 강점 5가지: 숫자는 요금표(lib/pricing)·수집 출처 목록에서 읽어 와서 바뀌어도 소개 페이지가 같이 따라간다
const AI_LIMITS: [string, number][] = (['basic', 'standard', 'premium'] as const).map((id) => [id, Number((PLANS.find((p) => p.id === id)?.specs.find(([k]) => k.startsWith('AI'))?.[1] ?? '').replace(/[^0-9]/g, ''))])
const AI_MAX = Math.max(...AI_LIMITS.map(([, n]) => n))
const GOV_COUNT = Math.floor(PRESS_SOURCES.filter((x) => x.kind === 'gov').length / 10) * 10

type Strength = { icon: Icon; title: string; lead: string; stat: string; statNote: string; points: string[] }
const STRENGTHS: Strength[] = [
  { icon: 'spark', title: 'AI 초안·법적 검수, 쓰는 만큼 넉넉하게', lead: '기자 수는 제한하지 않고 매체 한도 안에서 마음껏. 한도 걱정에 AI를 아끼지 않아도 됩니다.', stat: `월 최대 ${AI_MAX.toLocaleString('ko-KR')}회`, statNote: 'AI 초안·법적 검수 합계',
    points: [`베이직부터 월 ${AI_LIMITS[0][1].toLocaleString('ko-KR')}회, 프리미엄은 월 ${AI_MAX.toLocaleString('ko-KR')}회까지 (엔터프라이즈는 맞춤)`, `모자라면 100회 단위로 ${EXTRA_AI_FEE.toLocaleString('ko-KR')}원에 추가 — 요금제를 올리지 않아도 됩니다`, '편집장이 기자별 사용 한도를 정할 수도 있고, Gemini 기본·Claude 선택'] },
  { icon: 'inbox', title: '전국 지자체 보도자료가 알아서 모입니다', lead: '시·도·시·군·구 청과 지방공사·공단·재단 게시판을 30분마다 읽어 보도자료함 한 곳에 쌓습니다.', stat: `${GOV_COUNT}곳+`, statNote: '지자체·공공기관 (계속 추가 중)',
    points: ['기관 홈페이지를 돌아다니지 않고, 우리 매체 분야에 맞는 자료만 추천 탭에', '사진은 본문에, 한글·PDF·워드 첨부는 읽어서 본문에 자동 입력', '같은 자료는 하나로 합치고, 이미 쓴 자료는 “기사화됨”으로 표시'] },
  { icon: 'layout', title: '홈페이지 기사 배치, 클릭 몇 번이면 끝', lead: '코드도 디자이너도 필요 없습니다. 기사 제목을 검색해 칸에 넣기만 하면 홈 화면이 바뀝니다.', stat: '5가지 홈 모양', statNote: '한국형 3 · 미국형 2',
    points: ['헤드라인·톱·주요뉴스 칸에 기사를 직접 배치, 비운 칸은 최신 기사로 자동 채움', '내 매체에 맞는 홈 모양을 골라 PC·모바일 화면으로 미리 보기', '슬라이드 넘김 간격, 협력·후원 기관 로고 띠까지 설정 화면에서'] },
  { icon: 'chart', title: '기사별 성적을 한눈에', lead: '오늘 무엇이 읽혔는지, 어떤 기사가 반응이 컸는지 한 화면에서 봅니다.', stat: '한 화면', statNote: '조회·공유·댓글',
    points: ['오늘·이번 주·이번 달·올해·전체 조회수와 최근 30일 그래프', '기사별 조회·댓글·공유 순위, 기간과 정렬을 바꿔 가며 확인', '새 댓글을 보면서 바로 관리, 기자는 내가 쓴 기사의 성적만'] },
  { icon: 'receipt', title: '광고 배치와 수정, 직접 자유롭게', lead: '광고를 넣거나 바꿀 때마다 개발사에 요청하지 않아도 됩니다. 편집국에서 바로 고칩니다.', stat: '내 손으로', statNote: '배너·계약 광고',
    points: ['배너를 끌어서 순서를 바꾸고 다른 자리로 옮기고, PC·모바일 이미지를 따로 올리기', '게재 기간을 정해 두면 시작일에 자동으로 나가고 끝나면 내려갑니다', '달력에서 빈 날짜를 골라 자리 예약, 견적서·게재 확인서(PDF)와 세금계산서 정보까지 한 곳에서'] },
]

// 그 밖의 강점 4가지 (위 5가지에 이어 6~9번)
const MORE_STRENGTHS: { icon: Icon; title: string; lead: string; chip: string; points: string[] }[] = [
  { icon: 'scale', title: 'AI 법적 검수', lead: '제출 전에 한 번 더. 위험한 문장을 찾아 고칠 문장까지 알려 줍니다.', chip: '명예훼손·저작권·개인정보',
    points: ['위험 문장마다 이유와 고칠 문장을 보여 주고, 바꾸기 / 그대로 두기를 고릅니다', '초안은 항상 “작성중”으로 저장되고 사람이 확인한 뒤 발행합니다', '법률 자문이 아닌 참고용 점검입니다'] },
  { icon: 'search', title: '네이버·구글 검색 등록 대행', lead: '개통할 때 운영팀이 검색 등록을 대신 끝내 드립니다.', chip: '세팅비 포함',
    points: ['서치어드바이저·서치콘솔 등록, 소유 확인, 사이트맵·RSS 제출까지', '발행하면 구글 뉴스가 알아보는 형식(기자·발행 시각·언론사 정보)으로 자동 표시', '다른 프로그램에서 옮겨 와도 옛 기사 주소를 새 기사로 연결해 검색 노출 유지'] },
  { icon: 'share', title: '여러 매체, 한 번 로그인에 동시 송고', lead: '매체마다 CMS를 따로 계약하고 로그인할 필요가 없습니다.', chip: '프리미엄 · 그룹장 화면',
    points: ['기사 한 건을 골라 다른 매체에도 한 번에 올리고, 섹션은 자동으로 맞춥니다', '원본을 고치면 사본에도 반영, 원본 표시로 검색엔진이 중복 문서로 보지 않습니다', '본문 바이라인의 매체 이름까지 자동으로 바뀝니다'] },
  { icon: 'phone', title: '휴대폰으로 쓰고 승인하고 발행', lead: '현장에서도 편집국이 멈추지 않습니다.', chip: '설치 없이 웹에서',
    points: ['휴대폰으로 기사 작성·승인·발행, 사진에는 매체 이름 워터마크가 자동으로', '컴퓨터가 꺼져도 쓰던 글은 자동 임시 저장, 발행 뒤 고친 내용은 기록·되돌리기', '지정한 시각에 맞춰 공개하는 예약 발행'] },
]

export default async function ProductHome() {
  const beta = isBeta()
  // 홈페이지 모양 5가지를 체험 신문의 실제 기사로 열어 보는 주소 (체험 신문이 없으면 구조 그림만)
  const demoUrls = await layoutDemoUrls(HOME_LAYOUTS.filter((l) => l.ready).map((l) => l.key))
  const daysLeft = betaDaysLeft()
  const FAQ_ALL = [...FAQ, ...pricingFaq(beta)]
  return (
    <div className="min-h-screen overflow-x-hidden bg-white text-[#14171C] [word-break:keep-all]" style={{ ['--serif' as string]: "'Noto Serif KR', Georgia, serif" }}>
      {/* eslint-disable-next-line @next/next/no-page-custom-font */}
      <link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Noto+Serif+KR:wght@700&display=swap" />

      {/* 검색엔진용 사이트 이름·로고 (구글이 검색 결과에 “IM 뉴스룸” 이름과 로고를 이 값으로 띄운다) */}
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: PRODUCT_JSONLD }} />
      <IslandNav
        logo={<Logo />}
        items={[{ href: '#strengths', label: '강점' }, { href: '#multi', label: '기능' }, { href: '#designs', label: '디자인 샘플' }, { href: '#ai', label: 'AI 초안' }, { href: '#search', label: '검색 등록' }, { href: '#security', label: '보안' }, { href: '#pricing', label: '요금' }, { href: `${PRODUCT.path}/start`, label: '창간 가이드' }, { href: `${PRODUCT.path}/migration`, label: '타사 이전' }, { href: '#faq', label: '자주 묻는 질문' }]}
        loginHref={appLink('/login')}
        trialHref={appLink('/trial')}
      />

      <main id="top">
        {/* ─── 첫 화면 ─── */}
        <section className="relative isolate overflow-hidden bg-white pb-40 pt-32 text-[#0F1115] sm:pt-40 lg:pb-48">
          <div className="pointer-events-none absolute inset-0 -z-10 bg-[radial-gradient(55%_45%_at_78%_18%,rgba(29,52,97,0.13),transparent_70%),radial-gradient(40%_35%_at_8%_70%,rgba(232,89,12,0.07),transparent_70%),linear-gradient(180deg,#F1F4F9_0%,#FFFFFF_80%)]" aria-hidden />

          <div className="mx-auto grid max-w-[1200px] items-center gap-14 px-4 sm:px-6 lg:grid-cols-[1fr_1.15fr]">
            <div>
              <p className="inline-flex items-center gap-2 rounded-full bg-white/80 px-3.5 py-1.5 text-[12.5px] font-medium tracking-[0.02em] text-[#5B616B] shadow-[inset_0_0_0_1px_rgba(232,89,12,0.18),0_6px_18px_-10px_rgba(232,89,12,0.35)]"><span className="h-1.5 w-1.5 rounded-full bg-[#E8590C]" aria-hidden />
                {beta ? <><span className="hidden sm:inline">출시 기념 베타 · </span><b className="font-semibold text-[#C2410C]">{BETA_END_LABEL}까지 가입 시 {BETA_PERIOD_LABEL} 반값</b><span className="hidden font-semibold text-[#C2410C] sm:inline"> · D-{daysLeft}</span></> : '지금 가입하면 첫 1주일 무료'}
              </p>
              <h1 className="mt-7 text-[31px] font-extrabold leading-[1.14] tracking-[-0.05em] sm:text-[44px] xl:text-[48px]">
                <span className="sm:whitespace-nowrap">기사 작성부터 발행까지,</span>
                <br />
                <span className="text-[#1D3461] sm:whitespace-nowrap">법적 검수까지.</span>
              </h1>
              <p className="mt-7 max-w-[31em] text-[17.5px] leading-[1.75] text-[#5B616B]">
                AI 초안·법적 검수 월 최대 {AI_MAX.toLocaleString('ko-KR')}회, 전국 지자체 보도자료 자동 수집, 홈 배치·통계·광고 관리까지 한 곳에서.
                인터넷신문 편집국을 <b className="font-semibold text-[#0F1115]">월 11만 원부터</b> 쓰세요.
              </p>
              <div className="mt-10 flex flex-wrap gap-3">
                <Pill href={appLink('/trial')}>1주일 무료 체험 시작</Pill>
                <Pill href="#apply" tone="light">서비스 신청</Pill>
              </div>
              <ul className="mt-8 flex flex-wrap gap-x-5 gap-y-2 text-[13.5px] text-[#5B616B]">
                <li>✓ 카드 등록 없이 1주일 무료</li>
                <li>✓ 설치 없이 웹에서</li>
                <li>✓ 쓰던 도메인 그대로</li>
                <li>✓ 기존 기사 이전 지원</li>
              </ul>
            </div>

            {/* 기기 구성: 실제 신문 사이트 화면 */}
            <div className="relative mx-auto w-full max-w-[640px] pb-10 lg:pb-0">
              <div className="pn-shell relative"><Browser src={`${IMG}/site-pc.jpg`} alt="IM 뉴스룸으로 만든 신문 사이트 PC 화면 (샘플 기사)" eager className="rounded-[calc(1.75rem-0.375rem)] !shadow-[0_40px_90px_-40px_rgba(16,24,40,0.55)]" /></div>
              <Phone src={`${IMG}/site-mobile.jpg`} alt="같은 신문 사이트의 휴대폰 화면" eager className="absolute -bottom-10 -left-4 w-[30%] sm:-left-10 lg:-bottom-16" />
              <div className="pn-float absolute -right-2 -top-6 rounded-2xl bg-white px-4 py-3 text-[#14171C] shadow-[0_24px_50px_-22px_rgba(16,24,40,0.4),inset_0_0_0_1px_rgba(15,17,21,0.05)] sm:-right-8">
                <p className="flex items-center gap-2 text-[12px] font-bold"><span className="h-2 w-2 rounded-full bg-[#1D3461]" />새 보도자료</p>
                <p className="mt-0.5 text-[22px] font-extrabold tabular-nums">23<span className="text-[13px] font-semibold text-[#8C929B]">건</span></p>
              </div>
              <div className="pn-float absolute -right-3 bottom-8 rounded-2xl bg-white px-4 py-3 text-[#14171C] shadow-[0_24px_50px_-22px_rgba(16,24,40,0.4),inset_0_0_0_1px_rgba(15,17,21,0.05)] sm:-right-10" style={{ animationDelay: '0.45s' }}>
                <p className="flex items-center gap-2 text-[12.5px] font-bold"><span className="grid h-5 w-5 place-items-center rounded-full bg-[#1D3461] text-[9px] text-white">AI</span>기사 초안 완성</p>
                <p className="mt-0.5 text-[11.5px] text-[#5B616B]">확인 메모 2건</p>
              </div>
              <div className="pn-float absolute left-[28%] top-[42%] hidden rounded-2xl bg-white px-4 py-3 text-[#14171C] shadow-[0_24px_50px_-22px_rgba(16,24,40,0.4),inset_0_0_0_1px_rgba(15,17,21,0.05)] sm:block" style={{ animationDelay: '0.7s' }}>
                <p className="flex items-center gap-2 text-[12.5px] font-bold"><span className="grid h-5 w-5 place-items-center rounded-full bg-[#3F7D5C] text-[10px] text-white">✓</span>3개 매체 송고 완료</p>
              </div>
            </div>
          </div>
        </section>

        {/* ─── 숫자 띠 ─── */}
        <section className="relative z-10 -mt-24 px-4 sm:px-6">
          <div className="pn-shell mx-auto max-w-[1100px]"><div className="pn-core grid grid-cols-2 overflow-hidden md:grid-cols-4">
            {[
              { n: AI_MAX, s: '회', label: 'AI 초안·법적 검수 · 월 최대', color: '#1D3461' },
              { n: GOV_COUNT, s: '곳+', label: '지자체·공공기관 보도자료 자동 수집', color: '#0F1115' },
              { n: 30, s: '분', label: '마다 새 보도자료 수집', color: '#0F1115' },
              { n: 11, s: '만 원', label: '부터 · 월 이용료 (VAT 별도 없음)', color: '#1D3461' },
            ].map((x, i) => (
              <div key={x.label} className={`px-6 py-7 text-center ${i % 2 ? '' : 'border-r'} border-[#EEF0F3] md:border-r md:last:border-r-0 ${i < 2 ? 'border-b md:border-b-0' : ''}`}>
                <p className="text-[38px] font-black tracking-[-0.045em] sm:text-[50px]" style={{ color: x.color }}><CountUp to={x.n} suffix={x.s} /></p>
                <p className="mt-1 text-[13.5px] font-medium text-[#5B616B]">{x.label}</p>
              </div>
            ))}
          </div></div>
        </section>

        {/* ─── 흐르는 기능 띠 ─── */}
        <div className="mt-16 overflow-hidden border-y border-[#EEF0F3] py-4" aria-hidden>
          <div className="pn-marquee flex w-max gap-10 text-[15px] font-bold text-[#8C929B]">
            {[...MARQUEE, ...MARQUEE].map((m, i) => (
              <span key={i} className="flex items-center gap-10">{m}<span className="text-[#1D3461]">·</span></span>
            ))}
          </div>
        </div>

        {/* ─── 강점 5가지 ─── */}
        <section id="strengths" className="scroll-mt-16 bg-white">
          <div className="mx-auto max-w-[1200px] px-4 py-24 sm:px-6 lg:py-32">
            <Reveal className="text-center">
              <Eyebrow icon="check" color="#1D3461">IM 뉴스룸의 강점</Eyebrow>
              <h2 className={`mt-5 ${H2}`}>쓰기 시작하면<br />차이가 나는 9가지</h2>
              <p className="mx-auto mt-5 max-w-[34em] text-[17px] leading-[1.8] text-[#5B616B]">기사를 쓰고, 모으고, 배치하고, 성적을 보고, 광고를 붙이는 일. 편집국이 매일 하는 일부터 가볍게 만들었습니다. 그리고 검수·검색 등록·여러 매체·모바일까지 더했습니다.</p>
            </Reveal>
            <ol className="mt-14 space-y-5">
              {STRENGTHS.map((x, i) => {
                const hero = i === 0
                return (
                  <li key={x.title}>
                    <Reveal>
                      <div className={hero ? 'pn-shell-dark' : 'pn-shell'}>
                        <div className={`${hero ? 'pn-core-dark text-white' : 'pn-core'} grid gap-8 p-7 sm:p-10 lg:grid-cols-[0.8fr_1.2fr] lg:gap-14`}>
                          <div>
                            <p className="flex items-center gap-3">
                              <span className={`grid h-9 w-9 place-items-center rounded-full text-[15px] font-black ${hero ? 'bg-[#E8590C] text-white' : 'bg-[#1D3461] text-white'}`}>{i + 1}</span>
                              <span className={`grid h-9 w-9 place-items-center rounded-xl ${hero ? 'bg-white/10 text-white' : 'bg-[#1D3461]/[0.06] text-[#16294D]'}`}><Glyph name={x.icon} className="h-[19px] w-[19px]" /></span>
                            </p>
                            <p className={`mt-6 text-[40px] font-black leading-none tracking-[-0.045em] sm:text-[52px] ${hero ? 'text-white' : 'text-[#1D3461]'}`}>{x.stat}</p>
                            <p className={`mt-2 text-[14px] font-medium ${hero ? 'text-[#A9B8D6]' : 'text-[#5B616B]'}`}>{x.statNote}</p>
                            {hero && (
                              <div className="mt-7 space-y-2.5" aria-label="요금제별 AI 월 한도">
                                {AI_LIMITS.map(([id, n]) => (
                                  <div key={id} className="flex items-center gap-3 text-[13px]">
                                    <span className="w-[4.5em] shrink-0 text-[#A9B8D6]">{PLANS.find((p) => p.id === id)?.name}</span>
                                    <span className="h-2.5 flex-1 overflow-hidden rounded-full bg-white/10"><span className="block h-full rounded-full bg-[#E8590C]" style={{ width: `${(n / AI_MAX) * 100}%` }} /></span>
                                    <span className="w-[3.2em] shrink-0 text-right font-bold tabular-nums">{n.toLocaleString('ko-KR')}</span>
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
              {MORE_STRENGTHS.map((x, i) => (
                <li key={x.title}>
                  <Reveal delay={(i % 2) * 90} className="h-full">
                    <div className="pn-shell h-full"><div className="pn-core h-full p-7 sm:p-8">
                      <p className="flex items-center gap-3">
                        <span className="grid h-9 w-9 place-items-center rounded-full bg-[#1D3461] text-[15px] font-black text-white">{i + 6}</span>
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
            <p className="mt-8 text-center text-[12.5px] text-[#8C929B]">AI 사용 한도는 요금제와 매체 설정에 따라 다르며, 지자체·공공기관 출처는 계속 늘리고 있습니다. 보도자료의 이용 조건은 기관마다 다르니 배포처 약관을 화면에서 확인할 수 있게 해 둡니다. 검색 결과 반영에는 보통 며칠~2주가 걸리며 노출 순위는 보장되지 않습니다.</p>
          </div>
        </section>

        {/* ─── 함께 송고 ─── */}
        <section id="multi" className="relative isolate scroll-mt-16 overflow-hidden bg-white text-[#0F1115]">
          <div className="mx-auto grid max-w-[1200px] items-center gap-14 px-4 py-24 sm:px-6 lg:py-32 lg:grid-cols-2">
            <Reveal>
              <Eyebrow icon="share" color="#1D3461">여러 매체 함께 송고</Eyebrow>
              <h2 className={`mt-5 ${H2}`}>매체가 몇 개든,<br />로그인은 한 번.</h2>
              <p className="mt-5 text-[17px] leading-[1.8] text-[#5B616B]">매체마다 CMS를 따로 계약하고 따로 로그인할 필요가 없습니다. 여러 매체를 운영한다면 기사 한 건을 골라서 다른 매체에도 한 번에 올립니다. 사본에는 원본 표시가 붙어 검색엔진이 중복 문서로 보지 않습니다.</p>
              <ul className="mt-7 space-y-3">
                <Check>매체마다 섹션이 달라도 자동으로 맞춰 송고</Check>
                <Check>원본을 고치면 사본에도 반영</Check>
                <Check>본문 바이라인의 매체 이름까지 자동 변경</Check>
              </ul>
            </Reveal>
            <Reveal delay={150}><SyndicateVisual /></Reveal>
          </div>
        </section>

        {/* ─── AI 초안 ─── */}
        <section id="ai" className="relative isolate scroll-mt-16 overflow-hidden bg-[#F7F8FA] text-[#0F1115]">
          <div className="mx-auto grid max-w-[1200px] items-center gap-14 px-4 py-24 sm:px-6 lg:py-32 lg:grid-cols-[1.05fr_0.95fr]">
            <Reveal className="order-2 lg:order-1"><ProofDemo /></Reveal>
            <Reveal delay={150} className="order-1 lg:order-2">
              <Eyebrow icon="spark" color="#1D3461">AI 기사 초안</Eyebrow>
              <h2 className={`mt-5 ${H2}`}>AI가 다듬되,<br /><span className="text-[#1D3461]">없는 사실은 만들지 않습니다.</span></h2>
              <p className="mt-5 text-[17px] leading-[1.8] text-[#5B616B]">버튼 한 번이면 AI가 보도자료를 기사체로 다시 씁니다. 그럴듯하게 “고급스럽게 다듬기”보다 중요한 건 오보를 내지 않는 것. 원문에 없는 숫자·인용·인물은 쓰지 않고, 과장이 의심되는 곳은 기자에게 메모로 알려줍니다.</p>
              <ul className="mt-7 space-y-3">
                <Check>원문에 없는 숫자·인용문·인물은 만들지 않음</Check>
                <Check>“업계 최초”, “획기적인” 같은 근거 없는 수식어 제거</Check>
                <Check>확인이 필요한 수치·주장은 “기자 확인 메모”로 표시</Check>
                <Check>초안은 항상 ‘작성중’으로 저장, 사람이 확인 후 발행</Check>
                <Check>제출 전 “AI 검수”로 명예훼손·저작권·개인정보 위험 문장을 찾고, 항목마다 고칠 문장으로 바꾸기/그대로 두기</Check>
                <Check>Gemini 기본·Claude 선택, 한쪽이 막히면 다른 AI가 대신 작성</Check>
                <Check>새 AI는 우리 보도자료로 나란히 비교하고, 기자들이 블라인드로 골라 결정</Check>
              </ul>
            </Reveal>
          </div>
        </section>

        {/* ─── 보도자료함 ─── */}
        <div className="pt-16"><TrialStrip beta={beta} /></div>

        <section id="press" className="scroll-mt-16">
          <div className="mx-auto grid max-w-[1200px] items-center gap-14 px-4 py-24 sm:px-6 lg:py-32 lg:grid-cols-[0.9fr_1.1fr]">
            <Reveal>
              <Eyebrow icon="inbox" color="#16294D">보도자료함</Eyebrow>
              <h2 className={`mt-5 ${H2}`}>보도자료를 찾으러 다니지 마세요.<br />메일함까지 알아서 모입니다.</h2>
              <p className="mt-5 text-[17px] leading-[1.8] text-[#3B4048]">뉴스와이어와 전국 지자체·공공기관의 보도자료가 30분마다 들어오고, <strong>기자 메일함으로 온 보도자료</strong>도 자동으로 같은 함에 쌓입니다. 우리 매체 분야에 맞는 것만 추천 탭에 뜹니다.</p>
              <ul className="mt-7 space-y-3">
                <Check>지메일 필터 한 번 설정하면 보도자료 메일만 자동 수집 (개인 메일은 제외) · 부가 서비스</Check>
                <Check>보낸 기관·제목 정리, 첨부 사진은 본문에, 한글·PDF·워드 내용은 읽어서 본문에 자동 입력</Check>
                <Check>같은 자료가 여러 기자에게 와도 하나로, 이미 쓴 자료는 “기사화됨” 표시</Check>
                <Check>배포처 약관(하루 사용 건수)까지 화면에서 확인</Check>
              </ul>
              <MailForwardVisual />
            </Reveal>
            <Reveal delay={150}><PressInboxMock /></Reveal>
          </div>
        </section>

        {/* ─── 검색 등록 대행 ─── */}
        <section id="search" className="scroll-mt-16 bg-[#F7F8FA]">
          <div className="mx-auto grid max-w-[1200px] items-center gap-14 px-4 py-24 sm:px-6 lg:py-32 lg:grid-cols-[1.1fr_0.9fr]">
            <Reveal className="order-2 lg:order-1"><SearchMock /></Reveal>
            <Reveal delay={150} className="order-1 lg:order-2">
              <Eyebrow icon="search" color="#16294D">검색 등록 대행</Eyebrow>
              <h2 className={`mt-5 ${H2}`}>네이버·구글 검색 등록,<br />저희가 대신 합니다.</h2>
              <p className="mt-5 text-[17px] leading-[1.8] text-[#3B4048]">
                기사는 검색에 떠야 읽힙니다. 개통할 때 운영팀이 <strong>네이버 서치어드바이저·구글 서치콘솔 등록부터 소유 확인, 사이트맵 제출까지</strong> 대신 끝내 드립니다. 대표님과 기자는 기사만 쓰시면 됩니다.
              </p>
              <ul className="mt-7 space-y-3">
                <Check>네이버·구글 등록과 소유 확인, 사이트맵·RSS 제출을 운영팀이 대행 (세팅비 포함)</Check>
                <Check>기사를 발행하면 구글 뉴스가 알아보는 형식(기자·발행 시각·언론사 정보)으로 자동 표시</Check>
                <Check>새 기사는 뉴스 사이트맵·RSS로 바로 검색엔진에 알림</Check>
                <Check>여러 매체에 함께 송고해도 원문 기사로 대표 주소를 알려 검색 순위가 나뉘지 않게</Check>
                <Check>프로그램을 옮겨도 옛 기사 주소는 새 기사로 연결해 쌓아 온 검색 노출을 지킵니다</Check>
                <Check>구글 서치콘솔에 대표님 계정을 소유자로 추가해 검색 성적을 직접 확인</Check>
              </ul>
              <p className="mt-5 text-[13px] leading-relaxed text-[#5B616B]">검색 결과 반영에는 보통 며칠~2주가 걸리며, 노출 순위는 보장되지 않습니다. 네이버 “뉴스” 탭 노출은 언론사의 뉴스 검색제휴 심사가 따로 필요합니다.</p>
            </Reveal>
          </div>
        </section>

        {/* ─── 기능 모음 ─── */}
        <section className="bg-white">
          <div className="mx-auto max-w-[1200px] px-4 py-24 sm:px-6 lg:py-32">
            <Reveal className="text-center"><h2 className={H2}>편집국에 필요한 것은 다 있습니다</h2></Reveal>
            <div className="mt-16 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {FEATURES.map((f, i) => (
                <Reveal key={f.title} delay={(i % 4) * 80}>
                  <div className="pn-shell pn-lift group h-full"><div className="pn-core h-full p-6">
                    <span className="grid h-11 w-11 place-items-center rounded-2xl bg-[#1D3461]/[0.06] text-[#16294D] transition-colors duration-500 group-hover:bg-[#1D3461] group-hover:text-white">
                      <Glyph name={f.icon} className="h-[22px] w-[22px]" />
                    </span>
                    <p className="mt-5 text-[17px] font-bold">{f.title}</p>
                    <p className="mt-1.5 text-[14px] leading-relaxed text-[#5B616B]">{f.body}</p>
                  </div></div>
                </Reveal>
              ))}
            </div>
          </div>
        </section>

        {/* ─── 자세한 기능 (접어 둠) ─── */}
        {/* ─── 홈페이지 모양 5가지 ─── */}
        <section id="designs" className="scroll-mt-16 bg-[#F7F8FA]">
          <div className="mx-auto max-w-[1200px] px-4 py-24 sm:px-6 lg:py-32">
            <Reveal className="text-center">
              <p className="text-[13px] font-semibold tracking-[0.06em] text-[#1D3461]">홈페이지 모양</p>
              <h2 className={`mt-3 ${H2}`}>우리 신문에 맞는<br className="sm:hidden" /> 모양을 고르세요</h2>
              <p className="mx-auto mt-4 max-w-[38em] text-[17px] leading-[1.8] text-[#5B616B]">
                한국식 3가지와 미국식 2가지, 모두 5가지 홈페이지 모양이 준비되어 있습니다. 기사와 로고·색은 그대로 입히고 첫 화면의 짜임새만 바꿉니다. 카드의 화면은 <strong className="text-[#0F1115]">체험 신문의 실제 기사로 만든 홈페이지</strong>입니다. 카드를 누르면 직접 열려서 기사도 눌러 읽어 보고, 위쪽 띠에서 5가지를 바꿔 가며 비교해 보실 수 있습니다. 나중에 바꾸고 싶으면 요청 한 번으로 운영팀이 바꿔 드립니다.
              </p>
            </Reveal>
            <ul className="mt-14 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-5">
              {HOME_LAYOUTS.map((l, i) => (
                <li key={l.key} className="h-full">
                  <Reveal delay={i * 80} className="h-full">
                    {(() => {
                      const card = (
                        <div className="pn-shell h-full"><div className="pn-core h-full p-3.5 transition-transform duration-500 ease-[cubic-bezier(0.32,0.72,0,1)] group-hover:-translate-y-1 sm:p-4">
                          {/* 체험 신문의 실제 화면 캡처 (public/designs) */}
                          {/* eslint-disable-next-line @next/next/no-img-element */}
                          <img src={`/designs/${l.key}.webp`} width={800} height={600} loading="lazy" alt={`${l.name} ${l.label} 홈페이지 화면 예시`} className="aspect-[4/3] w-full rounded-lg object-cover object-top ring-1 ring-black/10" />
                          <p className="mt-3.5 text-[15.5px] font-extrabold tracking-[-0.02em]">{l.name}</p>
                          <p className="text-[13.5px] font-semibold text-[#1D3461]">{l.label}</p>
                          <p className="mt-2 text-[12.5px] leading-[1.6] text-[#5B616B]">{l.fit}에 어울립니다.</p>
                          {demoUrls?.[l.key] && <p className="mt-3 text-[13px] font-bold text-[#1D3461]">실제 화면 보기 →</p>}
                        </div></div>
                      )
                      return demoUrls?.[l.key]
                        ? <a href={demoUrls[l.key]} target="_blank" rel="noopener" className="group block h-full" aria-label={`${l.name} ${l.label}: 체험 신문의 실제 화면 열기`}>{card}</a>
                        : card
                    })()}
                  </Reveal>
                </li>
              ))}
            </ul>
            <div className="mx-auto mt-12 max-w-[860px] rounded-[28px] bg-[#16294D] px-7 py-9 text-center text-white sm:px-12 sm:py-12">
              <p className="text-[26px] font-extrabold leading-[1.3] tracking-[-0.04em] [text-wrap:balance] sm:text-[36px]">
                기본 디자인을 고르시면,<br />개통 전에 원하시는 디자인으로 맞춰 드립니다.
              </p>
              <p className="mx-auto mt-5 max-w-[34em] text-[16px] leading-[1.85] text-white/80 sm:text-[18px]">
                신청서에서 마음에 드는 기본 모양을 고르세요. 바꾸고 싶은 부분이나 추가하고 싶은 칸이 있으면 개통 전에 말씀해 주세요. 오픈 전에 수정해서 확인받은 뒤 개통합니다. 모양 설정과 수정은 세팅 작업에 포함되어 있습니다.
              </p>
            </div>
          </div>
        </section>

        <MoreFeatures count={7}>
        {/* ─── 그룹·권한 ─── */}
        <section id="team" className="scroll-mt-16 bg-[#F7F8FA]">
          <div className="mx-auto grid max-w-[1200px] items-center gap-14 px-4 py-24 sm:px-6 lg:py-32 lg:grid-cols-[0.95fr_1.05fr]">
            <Reveal>
              <Eyebrow icon="users" color="#16294D">그룹 · 권한</Eyebrow>
              <h2 className={`mt-5 ${H2}`}>발행인·편집장·기자,<br />매체마다 다른 직급까지.</h2>
              <p className="mt-5 text-[17px] leading-[1.8] text-[#3B4048]">여러 매체를 가진 발행인은 그룹 전체를, 편집장은 자기 매체를, 기자는 자기 기사를 봅니다. 한 사람이 여러 매체에서 일하면 매체마다 직급을 따로 줄 수 있습니다.</p>
              <ul className="mt-7 space-y-3">
                <Check>A매체 편집장 · B매체 기자처럼 매체별 직급, 상단바에서 바로 전환</Check>
                <Check>가입할 때 소속 매체를 고르면 그 매체 발행인이 승인</Check>
                <Check>다른 그룹(다른 언론사)의 회원·기사는 DB에서부터 차단</Check>
                <Check>휴대폰에서도 같은 화면 — 현장에서 쓰고, 이동 중에 승인</Check>
              </ul>
            </Reveal>
            <Reveal delay={150}><TeamMock /></Reveal>
          </div>
        </section>

        {/* ─── 홈 편집판 + 승인 ─── */}
        <section className="bg-white">
          <div className="mx-auto grid max-w-[1200px] items-center gap-14 px-4 py-24 sm:px-6 lg:py-32 lg:grid-cols-[1.1fr_0.9fr]">
            <Reveal className="order-2 lg:order-1"><HomeBoardMock /></Reveal>
            <Reveal delay={150} className="order-1 lg:order-2">
              <Eyebrow icon="layout" color="#16294D">홈 편집판 · 승인 흐름</Eyebrow>
              <h2 className={`mt-5 ${H2}`}>첫 화면은<br />편집장이 정합니다.</h2>
              <p className="mt-5 text-[17px] leading-[1.8] text-[#3B4048]">헤드라인, 톱, 주요 기사, 추천 자리에 어떤 기사를 둘지 고르고 “반영”을 누르면 끝. 비워 둔 자리는 최신 기사로 채워집니다.</p>
              <div className="mt-7 rounded-xl border border-[#E4E6EA] bg-white p-5">
                <p className="text-[13px] font-bold text-[#5B616B]">기자가 쓰고, 편집장이 승인하고</p>
                <div className="mt-3"><ApprovalFlow /></div>
                <p className="mt-3 text-[13.5px] text-[#5B616B]">반려할 때는 사유가 기자에게 그대로 전달됩니다.</p>
              </div>
            </Reveal>
          </div>
        </section>

        {/* ─── 고객센터 ─── */}
        <section id="support" className="scroll-mt-16 bg-[#F7F8FA]">
          <div className="mx-auto grid max-w-[1200px] items-center gap-14 px-4 py-24 sm:px-6 lg:py-32 lg:grid-cols-[0.9fr_1.1fr]">
            <Reveal>
              <Eyebrow icon="headset" color="#16294D">고객센터 내장</Eyebrow>
              <h2 className={`mt-5 ${H2}`}>요청·공지·청구서까지<br />편집국 화면 안에서.</h2>
              <p className="mt-5 text-[17px] leading-[1.8] text-[#3B4048]">
                따로 된 회원사 사이트에 다시 로그인할 필요가 없습니다. 기사를 쓰던 화면의 “고객센터” 메뉴에서 바로 요청하고, 답변이 오면 메뉴에 숫자로 알려드립니다.
              </p>
              <ul className="mt-7 space-y-3">
                <Check>업무요청: 유형 선택·파일 첨부, 접수 → 진행 → 완료 단계 확인</Check>
                <Check>운영팀 공지·업데이트 소식을 뉴스룸 첫 화면에서</Check>
                <Check>월별 청구서를 국내 카드·카카오페이·네이버페이로 바로 결제, 자동결제 등록</Check>
                <Check>업무요청은 매체를 맡은 담당 매니저에게 자동 배정</Check>
                <Check>기자는 본인 요청만, 청구서는 편집장 이상만 보도록 권한 분리</Check>
              </ul>
            </Reveal>
            <Reveal delay={150}><SupportMock /></Reveal>
          </div>
        </section>

        {/* ─── 뉴스레터 ─── */}
        <section id="newsletter" className="scroll-mt-16">
          <div className="mx-auto grid max-w-[1200px] items-center gap-14 px-4 py-24 sm:px-6 lg:py-32 lg:grid-cols-[0.9fr_1.1fr]">
            <Reveal>
              <Eyebrow icon="mail" color="#16294D">뉴스레터</Eyebrow>
              <h2 className={`mt-5 ${H2}`}>독자를 다시 불러오는<br />뉴스레터, 편집국에서 바로.</h2>
              <p className="mt-5 text-[17px] leading-[1.8] text-[#3B4048]">
                홈페이지 아래 <strong>구독 칸</strong>으로 독자를 모으고, 편집국에서 기사만 고르면 <strong>매체 로고·색 그대로</strong> 뉴스레터가 나갑니다. 따로 메일 프로그램을 쓰거나 제작을 맡길 필요가 없습니다.
              </p>
              <ul className="mt-7 space-y-3">
                <Check>매체 홈페이지에 구독 신청 칸 기본 제공 — 독자가 신청하면 구독자 명단에 자동으로 쌓임</Check>
                <Check>확인 메일을 눌러야 구독되는 이중 확인, 메일마다 수신거부 링크 자동 — 정보통신망법 수신 동의 절차를 대비</Check>
                <Check>발행한 기사를 골라 몇 번 누르면 끝 — 미리보기·나에게 시험 발송·보낸 기록</Check>
                <Check>매체 로고와 대표 색으로 만들어져 독자가 한눈에 알아봄</Check>
                <Check>쓰던 프로그램의 구독자 명단(수신 동의 받은 분)도 한 번에 옮겨 오기</Check>
              </ul>
              <p className="mt-5 text-[13px] leading-relaxed text-[#5B616B]">스탠다드 주 1회 · 회당 2,000명, 프리미엄 주 2회 · 회당 5,000명까지 추가 비용 없이 보낼 수 있습니다 (베이직은 제공하지 않습니다).</p>
            </Reveal>
            <Reveal delay={150}><NewsletterMock /></Reveal>
          </div>
        </section>

        {/* ─── 전문지 맞춤 ─── */}
        <section id="vertical" className="scroll-mt-16">
          <div className="mx-auto grid max-w-[1200px] items-center gap-14 px-4 py-24 sm:px-6 lg:py-32 lg:grid-cols-[1.1fr_0.9fr]">
            <Reveal delay={150} className="order-2 lg:order-1">
              <div className="mx-auto grid max-w-[560px] items-start gap-5 sm:grid-cols-[1fr_260px]">
                <div className="rounded-2xl bg-[#0B4D3B] p-6 text-white shadow-[0_30px_70px_-30px_rgba(11,77,59,0.8)]">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src="/sites/shippingtimes/logo-full-white.svg" alt="Shipping Times 로고" className="h-10 w-auto" />
                  <p className="mt-5 text-[11px] tracking-[0.24em] text-[#D9C08E]">SHIPPING TIMES SPECIAL</p>
                  <p className="mt-1 text-[20px] font-extrabold">국제물류 전문뉴스</p>
                  <ul className="mt-4 grid grid-cols-2 gap-2 text-[12.5px]">
                    {['해운', '물류·포워딩', '항만', '항공화물', '무역·통관', '조선·해양'].map((x) => (
                      <li key={x} className="rounded-lg border border-white/15 bg-white/5 px-3 py-2">{x}</li>
                    ))}
                  </ul>
                  <p className="mt-4 text-[11.5px] leading-relaxed text-white/60">보도자료함 추천도 해운·항만·통관 같은 분야 키워드로</p>
                </div>
                <div style={{ ['--brand' as string]: '#0B4D3B', ['--gold' as string]: '#B8975A', ['--gold-ink' as string]: '#78623A', ['--brand-dark' as string]: '#083629' }}>
                  <IndexWidget series={DEMO_INDEX} />
                </div>
              </div>
            </Reveal>
            <Reveal className="order-1 lg:order-2">
              <Eyebrow icon="chart" color="#16294D">전문지 맞춤</Eyebrow>
              <h2 className={`mt-5 ${H2}`}>해운지는 해운지답게,<br />의료지는 의료지답게.</h2>
              <p className="mt-5 text-[17px] leading-[1.8] text-[#3B4048]">같은 {PRODUCT.name}이라도 매체마다 로고·색·섹션·첫 화면이 다릅니다. 업계 사람들이 매일 찾아오게 만드는 분야별 위젯도 붙일 수 있습니다.</p>
              <ul className="mt-7 space-y-3">
                <Check>해운 운임지수(SCFI·KCCI) 주간 그래프 — 편집국이 매주 값만 입력</Check>
                <Check>“국제물류 전문뉴스”, “케어 전문뉴스”처럼 매체별 전문 섹션 묶음</Check>
                <Check>분야 키워드로 보도자료 맞춤 선별, 분야별 보도자료 출처 연결</Check>
                <Check>도메인 연결 전에도 매체마다 따로 된 주소로 미리 확인</Check>
              </ul>
            </Reveal>
          </div>
        </section>

        {/* ─── 완성 화면 ─── */}
        <section id="showcase" className="relative isolate scroll-mt-16 overflow-hidden bg-[#F7F8FA] text-[#0F1115]">
          <div className="mx-auto max-w-[1200px] px-4 py-24 sm:px-6 lg:py-32">
            <Reveal className="text-center">
              <p className="text-[13px] font-semibold tracking-[0.06em] text-[#1D3461]">완성 화면</p>
              <h2 className={`mt-3 ${H2}`}>이런 신문이 만들어집니다</h2>
              <p className="mx-auto mt-4 max-w-[36em] text-[17px] leading-[1.8] text-[#5B616B]">
                저희가 운영하는 보건·복지·요양 전문지 <strong className="text-[#0F1115]">더케어타임즈</strong>의 실제 디자인입니다. 매체 로고와 색을 입혀 우리 신문만의 모습으로 바꿉니다.
              </p>
            </Reveal>
            <Reveal delay={150} className="relative mx-auto mt-14 max-w-[980px]">
              <Browser src={`${IMG}/site-article.jpg`} alt="기사 화면 (샘플 기사)" url="thecaretimes.net/news/…" />
              <Phone src={`${IMG}/site-mobile-menu.jpg`} alt="휴대폰에서 왼쪽에서 열리는 전체 메뉴" className="absolute -bottom-12 -right-2 w-[26%] sm:-right-10" />
            </Reveal>
            <div className="mt-24 grid gap-4 sm:grid-cols-3">
              {[
                { t: 'PC · 휴대폰 자동 대응', d: '한 번 쓰면 두 화면에 맞게' },
                { t: '실시간·많이 본 뉴스', d: '자동으로 채워지는 사이드 영역' },
                { t: '매체 색상·로고 적용', d: '같은 틀, 우리 신문만의 모습' },
              ].map((x, i) => (
                <Reveal key={x.t} delay={i * 100}>
                  <div className="h-full border-t border-[#DADFE8] pt-5">
                    <p className="text-[16.5px] font-bold">{x.t}</p>
                    <p className="mt-1 text-[14px] text-[#5B616B]">{x.d}</p>
                  </div>
                </Reveal>
              ))}
            </div>
            <p className="mt-6 text-center text-[12px] text-[#5B616B]">화면 속 기사와 사진은 레이아웃 확인용 샘플입니다.</p>
          </div>
        </section>

        {/* ─── 작업 순서 ─── */}
        <section>
          <div className="mx-auto max-w-[1200px] px-4 py-24 sm:px-6 lg:py-32">
            <Reveal className="text-center">
              <h2 className={H2}>보도자료 한 건이 기사가 되는 길</h2>
              <p className="mx-auto mt-4 max-w-[36em] text-[17px] leading-[1.8] text-[#3B4048]">옮겨 적기, 홍보 문구 걷어내기, 사진 정리는 {PRODUCT.name}이. 판단과 확인은 사람이.</p>
            </Reveal>
            <ol className="mt-14 grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
              {STEPS.map((s, i) => (
                <Reveal key={s.title} delay={i * 90}>
                  <li className="relative h-full border-t-2 border-[#1D3461] pt-5">
                    <p className="text-[42px] font-black leading-none tabular-nums text-[#1D3461]">{i + 1}</p>
                    <p className="mt-4 text-[21px] font-extrabold tracking-[-0.02em]">{s.title}</p>
                    <p className="mt-2 text-[14px] leading-[1.7] text-[#5B616B]">{s.body}</p>
                  </li>
                </Reveal>
              ))}
            </ol>
          </div>
        </section>

        </MoreFeatures>

        {/* ─── 저희가 먼저 씁니다 ─── */}
        <section>
          <div className="mx-auto max-w-[1200px] px-4 py-16 sm:px-6 lg:py-20">
            <div className="grid items-center gap-8 md:grid-cols-[1fr_1.2fr] md:gap-10">
              <Reveal>
                <Eyebrow icon="cloud" color="#16294D">직접 운영하며 만듭니다</Eyebrow>
                <h2 className={`mt-5 ${H2}`}>저희 매체가<br />먼저 씁니다.</h2>
              </Reveal>
              <Reveal delay={150}>
                <p className="text-[17px] leading-[1.9] text-[#3B4048]">
                  {PRODUCT.name}은 저희가 직접 운영하는 인터넷신문을 위해 만들었습니다. 보건·복지·요양 전문지 <strong>더케어타임즈</strong>를 시작으로, 국제물류 전문지 <strong>Shipping Times</strong>(준비 중) 등 운영 매체를 차례로 옮기고 있습니다.
                  매일 쓰면서 불편한 점을 먼저 고치니, 현장에서 필요한 기능이 먼저 들어갑니다.
                </p>
              </Reveal>
            </div>

            {/* 최근에 고친 것: 매일 쓰면서 고친다는 말의 실제 예 */}
            <Reveal>
              <p className="mt-14 text-[13px] font-bold tracking-[0.04em] text-[#1D3461]">최근에 고친 것</p>
            </Reveal>
            <ul className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {[
                { t: '첫 화면 톱기사 슬라이드', d: '톱기사를 1~10개 정해 두면 자동으로 넘어갑니다. 넘어가는 간격은 편집장이 홈 편집에서 정합니다.' },
                { t: '빈자리 없는 첫 화면', d: '주요뉴스 옆 “많이 본 뉴스” 칸이 왼쪽 높이에 맞춰 이어져 아래가 휑하지 않습니다.' },
                { t: '메일 보도자료 정리', d: '광고 메일처럼 디자인 코드가 섞여 오는 HTML 메일도 글자만 깔끔하게 보도자료함에 들어옵니다.' },
                { t: '개통 때 디자인 점검', d: '시작용 기사를 확인한 뒤, 바꾸고 싶은 디자인을 받아 개통 전에 수정하는 단계를 넣었습니다.' },
              ].map((x, i) => (
                <li key={x.t} className="list-none">
                  <Reveal delay={i * 80} className="h-full">
                    <div className="pn-shell h-full">
                      <div className="pn-core h-full p-6">
                        <p className="text-[16.5px] font-extrabold tracking-[-0.02em]">{x.t}</p>
                        <p className="mt-2 text-[14.5px] leading-[1.75] text-[#5B616B]">{x.d}</p>
                      </div>
                    </div>
                  </Reveal>
                </li>
              ))}
            </ul>
          </div>
        </section>

        {/* ─── 보안 ─── */}
        <section id="security" className="relative isolate scroll-mt-16 overflow-hidden bg-[#121F3A] text-white">
          <div className="mx-auto max-w-[1200px] px-4 py-24 sm:px-6 lg:py-32">
            <div className="grid items-center gap-14 lg:grid-cols-[1fr_1fr]">
              <Reveal>
                <Eyebrow icon="lock" color="#A9BDE6">보안</Eyebrow>
                <h2 className={`mt-5 ${H2}`}>우리 신문 자료는<br />우리 신문만 봅니다.</h2>
                <p className="mt-5 max-w-[34em] text-[17px] leading-[1.8] text-[#C5CFE0]">여러 언론사가 함께 쓰는 서비스에서 가장 중요한 질문은 하나입니다. “다른 언론사가 우리 기사와 회원 정보를 볼 수 있는가.” {PRODUCT.name}은 이것을 화면에서 숨기는 게 아니라 자료를 저장하는 곳에서부터 막습니다.</p>
                <dl className="mt-8 grid max-w-[30em] grid-cols-3 gap-4 border-t border-white/15 pt-6">
                  {[
                    { k: '서버', v: '아마존 AWS' },
                    { k: '접속', v: '모두 암호화' },
                    { k: '백업', v: '매일 자동' },
                  ].map((x) => (
                    <div key={x.k}>
                      <dt className="text-[12.5px] text-[#8FA3C7]">{x.k}</dt>
                      <dd className="mt-1 text-[16px] font-bold">{x.v}</dd>
                    </div>
                  ))}
                </dl>
              </Reveal>
              <Reveal delay={150}>
                {/* 접근 규칙이 실제로 하는 일 */}
                <div className="pn-shell-dark"><div className="pn-core-dark p-5 sm:p-6">
                  <p className="text-[12.5px] font-semibold tracking-[0.06em] text-[#8FA3C7]">실제로 막히는 모습</p>
                  <ul className="mt-4 divide-y divide-white/10">
                    {[
                      { who: 'A신문 편집장', what: 'A신문 기사 목록', ok: true, res: '보임' },
                      { who: 'A신문 기자', what: '내 직급을 편집장으로 변경', ok: false, res: '거절' },
                      { who: 'B신문 기자', what: 'A신문 회원 명단', ok: false, res: '0건' },
                      { who: 'B신문 발행인', what: 'A신문 청구서', ok: false, res: '0건' },
                      { who: '비밀번호만 아는 사람', what: 'A신문 발행인 계정', ok: false, res: '코드 필요' },
                      { who: '출입 정지된 기자', what: '자기가 쓴 기사 지우기', ok: false, res: '거절' },
                      { who: '원격 로그아웃된 PC방 컴퓨터', what: '편집국 다시 열기', ok: false, res: '로그인 필요' },
                    ].map((r) => (
                      <li key={r.who + r.what} className="flex items-center gap-3 py-3.5">
                        <span className={`grid h-7 w-7 shrink-0 place-items-center rounded-full text-[13px] font-bold ${r.ok ? 'bg-[#1F9D6B]/20 text-[#5FD3A2]' : 'bg-[#E5483A]/15 text-[#FF8A7E]'}`} aria-hidden>{r.ok ? '✓' : '✕'}</span>
                        <span className="min-w-0 flex-1 text-[14.5px] leading-snug">
                          <span className="font-semibold">{r.who}</span>
                          <span className="text-[#8FA3C7]"> → </span>
                          <span className="text-[#C5CFE0]">{r.what}</span>
                        </span>
                        <span className={`shrink-0 rounded px-2 py-0.5 text-[12.5px] font-bold ${r.ok ? 'bg-[#1F9D6B]/20 text-[#5FD3A2]' : 'bg-[#E5483A]/15 text-[#FF8A7E]'}`}>{r.res}</span>
                      </li>
                    ))}
                  </ul>
                  <p className="mt-3 text-[12.5px] leading-relaxed text-[#8FA3C7]">화면을 거치지 않고 직접 요청해도 같은 결과입니다. 기능을 바꿀 때마다 이런 경우를 하나씩 시험합니다.</p>
                </div></div>
              </Reveal>
            </div>

            {/* 2단계 인증 사용법 */}
            <div id="mfa-guide" className="mt-24 scroll-mt-20 border-t border-white/10 pt-20">
              <div className="grid items-center gap-14 lg:grid-cols-[1.05fr_1fr]">
                <Reveal>
                  <Eyebrow icon="phone" color="#A9BDE6">2단계 인증</Eyebrow>
                  <h3 className="mt-4 text-[26px] font-extrabold leading-[1.3] tracking-[-0.03em] [text-wrap:balance] sm:text-[32px]">비밀번호 다음에 휴대폰 숫자 6자리.<br />은행 OTP와 같은 원리입니다.</h3>
                  <p className="mt-4 max-w-[34em] text-[16px] leading-[1.8] text-[#C5CFE0]">비밀번호는 새어 나갈 수 있지만, 내 휴대폰은 내 손에 있습니다. 2단계 인증을 켜면 비밀번호를 아는 사람도 내 휴대폰 없이는 편집국에 들어올 수 없습니다. 같은 기기에서는 90일에 한 번만 물어 번거롭지 않습니다.</p>
                  <div className="mt-8 grid gap-6 sm:grid-cols-2">
                    {MFA_STEPS.map((g) => (
                      <div key={g.when}>
                        <p className="flex items-baseline gap-2 border-b border-white/15 pb-2">
                          <span className="text-[15px] font-bold">{g.when}</span>
                          <span className="text-[12.5px] text-[#8FA3C7]">{g.note}</span>
                        </p>
                        <ol className="mt-3 space-y-3.5">
                          {g.steps.map((st, i) => (
                            <li key={st.t} className="flex gap-3">
                              <span className="grid h-6 w-6 shrink-0 place-items-center rounded-full bg-[#A9BDE6] text-[12px] font-bold text-[#121F3A] tabular-nums" aria-hidden>{i + 1}</span>
                              <span>
                                <span className="block text-[14.5px] font-semibold leading-snug">{st.t}</span>
                                <span className="mt-1 block text-[13px] leading-relaxed text-[#A9B6CE]">{st.d}</span>
                              </span>
                            </li>
                          ))}
                        </ol>
                      </div>
                    ))}
                  </div>
                </Reveal>
                <Reveal delay={150}>
                  <MfaMock />
                </Reveal>
              </div>
              <dl className="mt-14 grid gap-x-8 gap-y-6 sm:grid-cols-2 lg:grid-cols-4">
                {MFA_QA.map((x) => (
                  <div key={x.q} className="border-l-2 border-[#A9BDE6]/40 pl-4">
                    <dt className="text-[14.5px] font-bold">{x.q}</dt>
                    <dd className="mt-1.5 text-[13.5px] leading-relaxed text-[#A9B6CE]">{x.a}</dd>
                  </div>
                ))}
              </dl>
            </div>

            {/* 로그인 기록 · 원격 로그아웃 · 장기 미접속 정리 */}
            <div className="mt-24 border-t border-white/10 pt-20">
              <div className="grid items-center gap-14 lg:grid-cols-[1fr_1.05fr]">
                <Reveal className="order-2 lg:order-1">
                  <LoginHistoryMock />
                </Reveal>
                <Reveal delay={150} className="order-1 lg:order-2">
                  <Eyebrow icon="clock" color="#A9BDE6">로그인 기록 · 원격 로그아웃</Eyebrow>
                  <h3 className="mt-4 text-[26px] font-extrabold leading-[1.3] tracking-[-0.03em] [text-wrap:balance] sm:text-[32px]">누가 들어왔는지 보이고,<br />이상하면 바로 끊습니다.</h3>
                  <ul className="mt-7 space-y-5">
                    {ACCOUNT_GUARD.map((x) => (
                      <li key={x.t} className="flex gap-3.5">
                        <span className="mt-[3px] grid h-5 w-5 shrink-0 place-items-center rounded-full bg-[#1F9D6B]/25 text-[11px] font-bold text-[#5FD3A2]" aria-hidden>✓</span>
                        <span>
                          <span className="block text-[15.5px] font-bold">{x.t}</span>
                          <span className="mt-1 block text-[14px] leading-relaxed text-[#C5CFE0]">{x.d}</span>
                        </span>
                      </li>
                    ))}
                  </ul>
                </Reveal>
              </div>
            </div>

            <p className="mt-24 border-t border-white/10 pt-16 text-center text-[13px] font-semibold tracking-[0.06em] text-[#8FA3C7]">이런 걱정도 미리 막아 두었습니다</p>
            <div className="mt-8 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
              {SECURITY.map((f, i) => (
                <Reveal key={f.title} delay={(i % 4) * 80}>
                  <div className="pn-shell-dark pn-lift h-full"><div className="pn-core-dark h-full p-6">
                    <p className="flex items-center gap-2.5 text-[14px] text-[#8FA3C7]">
                      <Glyph name={f.icon} className="h-[18px] w-[18px] shrink-0 text-[#A9BDE6]" />
                      “{f.worry}”
                    </p>
                    <p className="mt-4 text-[18px] font-bold leading-snug">{f.title}</p>
                    <p className="mt-2 text-[14.5px] leading-relaxed text-[#C5CFE0]">{f.body}</p>
                  </div></div>
                </Reveal>
              ))}
            </div>
            <p className="mx-auto mt-10 max-w-[52em] text-center text-[12.5px] leading-relaxed text-[#6F83A8]">기술 정보 — Vercel·Supabase(AWS 기반, SOC 2 Type II 보안 감사), 모든 접속 HTTPS(TLS), 저장 데이터 암호화, 데이터베이스 행 단위 접근 규칙(RLS), TOTP 2단계 인증(DB에서도 aal2 확인), 끊긴 로그인 즉시 차단(DB에서 세션 확인), 로그인 기록 1년 보관, 카드 결제 Stripe(PCI DSS)</p>
            <p className="mt-3 text-center text-[13.5px] text-[#8FA3C7]">보안 점검 자료가 필요하시면 <a href={`mailto:${ISSUER.contact}`} className="font-semibold text-white underline decoration-white/30 underline-offset-4 hover:decoration-white">{ISSUER.contact}</a>로 문의해 주세요.</p>
          </div>
        </section>

        <div className="py-16"><TrialStrip beta={beta} /></div>

        {/* ─── 요금 ─── */}
        <section id="pricing" className="scroll-mt-16 bg-[#F7F8FA]">
          <div className="mx-auto max-w-[1200px] px-4 py-24 sm:px-6 lg:py-32">
            <Reveal className="text-center">
              <h2 className={H2}>필요한 건 기본으로, 요금은 가볍게</h2>
              <p className="mx-auto mt-4 max-w-[36em] text-[17px] leading-[1.8] text-[#3B4048]">기자 수는 제한하지 않습니다. AI 사용 횟수(초안·법적 검수)와 용량에 맞춰 고르세요.</p>
            </Reveal>
            <div className="mt-12"><Pricing /></div>
          </div>
        </section>

        {/* ─── 베타 기간: 1주일 무료 → 10월 31일까지 신청하면 첫 3개월 반값 → 4개월째부터 정상가 ─── */}
        {beta && (
          <section id="beta" className="scroll-mt-16 px-4 sm:px-6">
            <Reveal className="relative isolate mx-auto max-w-[1200px] overflow-hidden rounded-[2rem] bg-[#EFF2F7] px-6 py-16 text-[#0F1115] shadow-[inset_0_0_0_1px_rgba(29,52,97,0.08)] sm:px-14 sm:py-20">
              <div className="flex flex-wrap items-end justify-between gap-6">
                <div>
                  <p className="inline-flex items-center gap-2 text-[13px] font-semibold tracking-[0.06em] text-[#C2410C]"><span className="rounded bg-[#E8590C] px-1.5 py-0.5 text-[11.5px] tracking-normal text-white">D-{daysLeft}</span>출시 기념 베타 · {BETA_END_LABEL} 마감</p>
                  <h2 className="mt-4 text-[32px] font-extrabold leading-[1.25] tracking-[-0.03em] sm:text-[44px]">지금 가입하면<br />첫 1주일은 무료입니다</h2>
                  <p className="mt-4 max-w-[34em] text-[16px] leading-[1.75] text-[#5B616B]">정식 출시 전 베타 기간입니다. {BETA_END_LABEL}까지 가입한 신문사는 {BETA_PERIOD_LABEL} 이용료가 반값이고, {REGULAR_AFTER_LABEL} 정상가로 바뀝니다.</p>
                </div>
                <div className="flex flex-wrap gap-3">
                  <Pill href={appLink('/trial')}>1주일 무료 체험 시작</Pill>
                  <Pill href="#apply" tone="light">서비스 신청</Pill>
                </div>
              </div>
              <ol className="mt-14 grid gap-8 md:grid-cols-3 md:gap-6">
                {[
                  { when: '가입 후 7일', t: '1주일 무료 체험', d: '카드 등록 없이 모든 기능을 기자·편집장·그룹장으로 써 보기' },
                  { when: `${BETA_END_LABEL}까지 신청`, t: `${BETA_PERIOD_LABEL} 반값`, d: `${BETA_PERIOD_LABEL} 이용료 반값 · 세팅비 무료 · 기존 기사 이전 지원` },
                  { when: REGULAR_AFTER_LABEL, t: '정상가', d: '베이직 월 110,000원부터' },
                ].map((b, i) => (
                  <li key={b.t} className={`border-t-2 pt-5 ${i === 0 ? 'border-[#1D3461]' : i === 1 ? 'border-[#E8590C]' : 'border-[#DADFE8]'}`}>
                    <p className={`text-[12.5px] font-semibold tracking-[0.04em] ${i === 0 ? 'text-[#1D3461]' : i === 1 ? 'text-[#C2410C]' : 'text-[#5B616B]'}`}>{b.when}</p>
                    <p className="mt-2 text-[22px] font-extrabold tracking-[-0.02em]">{b.t}</p>
                    <p className="mt-1.5 text-[14px] leading-relaxed text-[#5B616B]">{b.d}</p>
                  </li>
                ))}
              </ol>
            </Reveal>
          </section>
        )}

        {/* ─── 자주 묻는 질문 ─── */}
        <section id="faq" className="scroll-mt-16">
          <div className="mx-auto max-w-[860px] px-4 py-24 sm:px-6 lg:py-32">
            <Reveal className="text-center"><h2 className={H2}>자주 묻는 질문</h2></Reveal>
            <div className="mt-10 border-t border-[#E3E7EE]">
              {FAQ_ALL.map((f) => (
                <details key={f.q} className="group border-b border-[#E3E7EE] px-1 py-5">
                  <summary className="flex cursor-pointer list-none items-center justify-between gap-4 text-[16.5px] font-bold [&::-webkit-details-marker]:hidden">
                    <span><span className="mr-2 text-[#1D3461]">Q.</span>{f.q}</span>
                    <span className="grid h-7 w-7 shrink-0 place-items-center rounded-full bg-[#F7F8FA] text-[18px] font-normal text-[#5B616B] transition-transform group-open:rotate-45" aria-hidden>+</span>
                  </summary>
                  <p className="mt-3 pl-7 text-[15px] leading-[1.8] text-[#3B4048]">{f.a}</p>
                </details>
              ))}
            </div>
          </div>
        </section>

        {/* ─── 신청 ─── */}
        <section id="apply" className="relative isolate scroll-mt-16 overflow-hidden bg-[#F7F8FA] text-[#0F1115]">
          <div className="mx-auto grid max-w-[1200px] gap-12 px-4 py-24 sm:px-6 lg:py-32 md:grid-cols-[0.8fr_1.2fr]">
            <div>
              <h2 className={H2}>서비스 신청</h2>
              <p className="mt-5 text-[17px] leading-[1.8] text-[#5B616B]">
                요금제를 고르고 신청서를 보내주시면 담당자가 연락드려 개통 일정과 계약 서류를 안내합니다. 첫 이용료는 정식 오픈 전에 청구서로 먼저 받고 납부를 확인한 뒤 오픈하며, 오픈 전에 취소하면 낸 금액을 모두 돌려드립니다. 신청만 한 지금은 비용이 생기지 않습니다.
              </p>
              <ul className="mt-8 space-y-3">
                {beta && <Check>{BETA_END_LABEL}까지 신청하면 {BETA_PERIOD_LABEL} 이용료 반값 · 세팅비 무료 ({REGULAR_AFTER_LABEL} 정상가)</Check>}
                <Check>1년 한 번에 결제하면 {ANNUAL_FREE}</Check>
                <Check>쓰던 도메인 그대로</Check>
                <Check>기존 기사 이전 지원</Check>
              </ul>
              <div className="mt-10 border-t border-[#DADFE8] pt-6">
                <p className="text-[15px] font-bold">아직 고민 중이라면</p>
                <p className="mt-1 text-[14px] text-[#5B616B]">카드 등록 없이 1주일 동안 모든 기능을 먼저 써 보세요.</p>
                <Pill href={appLink('/trial')} size="md" className="mt-4">1주일 무료 체험 시작</Pill>
              </div>
            </div>
            <div className="text-[#14171C]"><ApplyForm demoUrls={demoUrls} /></div>
          </div>
        </section>
      </main>

      {/* 휴대폰: 화면 아래 고정 버튼 */}
      <div className="pointer-events-none fixed inset-x-0 bottom-0 z-30 px-3 pb-[calc(10px+env(safe-area-inset-bottom))] sm:hidden">
        <Pill href={appLink('/trial')} className="pointer-events-auto w-full !text-[15.5px] shadow-[0_18px_40px_-14px_rgba(29,52,97,0.8)]">
          {beta ? `1주일 무료 체험 · ${BETA_PERIOD_LABEL} 반값` : '1주일 무료 체험 시작'}
        </Pill>
      </div>

      <footer className="border-t border-[#DADFE8] bg-[#F7F8FA] pb-20 text-[#5B616B] sm:pb-0">
        <div className="mx-auto flex max-w-[1200px] flex-wrap items-center justify-between gap-4 px-4 py-10 text-[13px] sm:px-6">
          <div className="flex items-center gap-3">
            <Logo />
            <span>인터넷신문을 위한 AI 편집국</span>
          </div>
          <div className="flex gap-5">
            <Link href={appLink('/login')} className="hover:text-[#0F1115]">편집국 로그인</Link>
            <a href="#apply" className="hover:text-[#0F1115]">서비스 신청</a>
            <Link href={`${PRODUCT.path}/start`} className="hover:text-[#0F1115]">창간 가이드</Link>
            <Link href={`${PRODUCT.path}/migration`} className="hover:text-[#0F1115]">타사 이전</Link>
            <Link href={`${PRODUCT.path}/domain`} className="hover:text-[#0F1115]">도메인 구입 안내</Link>
            <Link href={`${PRODUCT.path}/terms`} className="hover:text-[#0F1115]">이용약관</Link>
            <Link href={`${PRODUCT.path}/privacy`} className="font-semibold text-[#5B616B] hover:text-[#0F1115]">개인정보처리방침</Link>
            <Link href={`${PRODUCT.path}/en`} hrefLang="en" className="hover:text-[#0F1115]">English</Link>
          </div>
          <p className="w-full text-[12px] leading-relaxed text-[#5B616B]">
            운영: {ISSUER.company ?? PRODUCT.nameEn} · 문의 <a href="mailto:contact@imnewsroom.com" className="underline hover:text-[#0F1115]">contact@imnewsroom.com</a>
            <br />© {new Date().getFullYear()} {PRODUCT.nameEn}
          </p>
        </div>
      </footer>
    </div>
  )
}
