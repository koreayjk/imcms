import Anthropic from '@anthropic-ai/sdk'
import type { ForeignTopic } from './press-sources'
import { AI_STYLE_RULES } from './writing-guide'

export type AiDraft = {
  title: string
  subtitle: string
  paragraphs: string[]
  review_notes: string[]
  // 기사 키워드(태그) 3~5개 (기사 작성 가이드)
  keywords?: string[]
  // 섹션 후보를 알려 줬을 때 AI가 고른 섹션 이름 (자동 기사용)
  category?: string
  // 본문 중간에 넣는 표 (원문의 숫자·일정·항목을 정리한 것, 0~2개). after = 이 번호(1부터) 문단 뒤에 놓는다
  tables?: { caption: string; headers: string[]; rows: string[][]; source?: string; after?: number }[]
}

// ───────── 쓸 수 있는 모델과 가격 (100만 토큰당 달러, 비용 표시용) ─────────
export type AiProvider = 'anthropic' | 'gemini'
export type AiModel = { id: string; label: string; provider: AiProvider; input: number; output: number; note?: string }

export const AI_MODELS: AiModel[] = [
  { id: 'claude-opus-5-5', label: 'Claude Opus 5.5', provider: 'anthropic', input: 4, output: 20 },
  { id: 'claude-sonnet-5-5', label: 'Claude Sonnet 5.5', provider: 'anthropic', input: 2, output: 10 },
  // 2026년 말까지 할인가 (2027년부터 $1.50 / $7.50)
  { id: 'gemini-3.8-flash', label: 'Gemini 3.8 Flash', provider: 'gemini', input: 0.75, output: 3.75, note: '2027년부터 입력 $1.50 / 출력 $7.50' },
  { id: 'gemini-3.5-flash-lite', label: 'Gemini 3.5 Flash-Lite', provider: 'gemini', input: 0.3, output: 2.5 },
]

const KEY: Record<AiProvider, string> = { anthropic: 'ANTHROPIC_API_KEY', gemini: 'GEMINI_API_KEY' }
export const providerReady = (p: AiProvider) => !!process.env[KEY[p]]

// 실제로 쓰는 모델: Vercel 환경 변수 AI_MODEL (없으면 Gemini Flash, Gemini 키가 없을 때만 Claude)
export function activeModel(): AiModel | null {
  const chosen = AI_MODELS.find((m) => m.id === process.env.AI_MODEL)
  if (chosen && providerReady(chosen.provider)) return chosen
  if (providerReady('gemini')) return AI_MODELS.find((m) => m.id === 'gemini-3.8-flash')!
  if (providerReady('anthropic')) return AI_MODELS[0]
  return null
}

export const aiReady = () => activeModel() !== null


// 20년 차 기자처럼 쓰게 하는 작법 지시 (한국어 기사용). 보도자료를 말만 바꿔 옮기는 것이 아니라 한 편의 기사로 구성하게 한다
export const CRAFT_RULES = `기사 작법 (경력 20년 차 사회·경제부 기자의 글)
- 보도자료는 "재료"입니다. 문장을 바꿔 옮기지 말고 독자가 알고 싶은 순서로 다시 구성합니다. 기사 전체가 독자에게 "그래서 무슨 일이고, 나와 우리 지역에 무슨 뜻인가"를 답해야 합니다.
- 리드(첫 문단): 가장 새롭고 중요한 사실 하나를 1~2문장으로. 기관 이름과 "~는 ○일 ~한다고 밝혔다"로 시작하는 틀에 갇히지 말고, 독자가 바로 이해할 결과·수치·변화를 앞세웁니다.
- 둘째 문단(핵심 요지): 이 소식이 왜 지금 나왔고 무엇이 달라지는지를 짧게. 이후 문단은 중요한 순서대로 세부 사실, 구체적 수치, 대상·기간·방법, 관계자 발언을 배치합니다.
- 수치는 문장 속에 던져 두지 말고 의미를 붙입니다(전년·기준 대비, 규모의 크기, 대상 범위). 단, 비교 대상이 원문에 없으면 만들지 않습니다.
- 인용은 사실을 보강하는 핵심 한두 문장만 씁니다. "기대한다", "최선을 다하겠다" 같은 의례적 발언은 인용하지 않고 뺍니다.
- 원문에 근거가 있는 배경(그동안의 추진 경과, 제도의 취지, 이전 수치)은 문맥으로 풀어 줍니다. 원문에 없는 배경·통계·사례는 본문에 쓰지 않고, 기자가 더 취재하면 좋을 질문 2~3개를 review_notes에 "추가 취재 제안:"으로 적습니다(예: 비교할 전년도 수치, 반대 입장, 예산 출처, 대상자 규모).
- 원문이 밝히지 않은 것을 "밝히지 않았다"로 기사 한 단락을 채우지 않습니다. 필요하면 한 문장으로만 쓰고 review_notes에 적습니다.
- 마무리는 앞으로의 일정·절차·확인할 시점처럼 새 정보로 끝냅니다. "~에 귀추가 주목된다", "기대를 모은다", "의미가 크다", "~의 일환으로", "이번 ~를 계기로" 같은 상투적 맺음·연결 표현은 쓰지 않습니다.
- 문장 리듬: 짧은 문장과 중간 길이 문장을 섞습니다. 같은 어미("~했다")와 같은 주어로 세 문장 이상 이어지지 않게 합니다. 한 문장에 정보는 하나만 담습니다.
- 표: 원문에 비교·나열할 값이 3줄 이상 있을 때만(연도별·항목별 수치, 일정, 지원 내용·대상·금액, 순위) 표를 tables에 1개(많아야 2개) 넣습니다. 칸의 값은 원문 그대로 옮기고, 원문에 없는 수치를 채우지 않습니다. 표를 넣어도 같은 내용을 본문에서 줄줄이 되풀이하지 말고 본문은 표가 말해 주지 못하는 해석·맥락을 씁니다. caption은 표 제목, source에는 원문 출처(기관명), after에는 표를 놓을 문단 번호(2 이상)를 적습니다. 값이 3줄 미만이면 tables는 빈 배열입니다.
- 원문 수치를 단순 계산한 값(증감률·합계)은 계산식이 맞는지 확인한 경우에만 쓰고, 계산한 값은 review_notes에 "계산:"으로 적습니다.`

// 고정된 지시문 — 요청마다 바뀌지 않아야 캐시가 된다
const SYSTEM = `당신은 경력 20년 차 한국 인터넷신문 기자입니다. 기업·기관이 배포한 보도자료를 받아 그대로 옮기지 않고, 사실만 뼈대로 삼아 처음부터 한 편의 완성된 기사로 구성합니다. 독자가 "AI가 쓴 글"이 아니라 노련한 기자의 기사로 읽어야 합니다.

원칙
- 보도자료에 있는 사실만 씁니다. 원문에 없는 숫자, 날짜, 인물, 인용문, 배경 설명을 만들지 않습니다.
- 인용문은 원문 표현을 그대로 쓰되, 발언자 이름과 직함을 원문대로 붙입니다.
- 홍보성 수식어(최고의, 획기적인, 업계 최초 등 근거가 없는 표현)는 빼거나 "○○는 ~라고 밝혔다"처럼 주체를 밝혀 씁니다.
- 기사체로 씁니다: 3인칭, "~했다", "~밝혔다", "~할 예정이다". 존댓말과 "~습니다"체는 쓰지 않습니다.
- 역피라미드 구조: 첫 문단에 누가·언제·무엇을·왜를 담고, 뒤로 갈수록 세부 내용을 둡니다.
- 문의처, 연락처, 이메일, 웹사이트 주소, "○○ 소개" 같은 회사 소개 단락은 본문에서 뺍니다.
- 날짜는 원문에 적힌 대로 씁니다. 요일이나 연도를 추측해 덧붙이지 않습니다.
- 본문이 "[메일 본문 …]"과 "[첨부 문서: …]"로 나뉘어 있으면 둘 다 보도자료의 재료로 읽습니다. 보도자료를 메일 본문에 직접 쓴 경우, 첨부 문서에 담은 경우, 둘에 나눠 담은 경우가 모두 있으니 어느 쪽이 본문인지는 내용을 보고 판단합니다. 같은 내용이 양쪽에 있으면 한 번만 쓰고, 한쪽이 다른 쪽의 보충(수치·일정·인용·사진 설명 등)이면 합쳐서 씁니다. 인사말·서명·"첨부 확인 바랍니다"·메일 안내 문구는 기사에 쓰지 않습니다. 보도자료가 아닌 내용(보낸 사람의 작업 메모, 제목 후보, 해시태그 목록 등)은 쓰지 않습니다. 양쪽의 사실이 서로 다르면 review_notes에 적습니다.
- "이 기사는 ○○에서 배포한 보도자료를 바탕으로 작성됐습니다" 같은 출처·작성 경위 문장은 쓰지 않습니다.

형식
- title: 기사 제목. 아래 표기 규칙에 맞춰 30자 안팎. 따옴표 인용은 꼭 필요할 때만.
- subtitle: 부제목. 제목을 보완하는 한두 문장, 줄바꿈으로 구분 가능.
- paragraphs: 본문 문단 배열. 4~8개 문단, 문단마다 2~4문장. 바이라인([매체=기자])은 넣지 않습니다.
- tables: 본문 중간에 넣는 표(0~2개). 아래 "표" 규칙을 따릅니다. 없으면 빈 배열.
- keywords: 기사 키워드 3~5개.
- review_notes: 기자가 발행 전에 확인해야 할 점. 원문이 모호하거나 과장이 의심되는 주장, 확인이 필요한 수치, 원문과 제목의 강조점이 달라진 부분, "추가 취재 제안:" 등. 없으면 빈 배열.

${CRAFT_RULES}

${AI_STYLE_RULES}`

// 해외 언론(영문) 기사 → 한국 독자용 기사 (번역이 아니라 사실만 골라 새로 쓰고, 출처 매체를 본문에 밝힌다)
//   매체 분야(해외 언론 묶음)마다 독자와 주의할 점이 다르다
const FOREIGN_AUDIENCE: Record<ForeignTopic, { reader: string; example: string; extra: string }> = {
  israel: {
    reader: '한국 독자(특히 이스라엘과 성경에 관심 있는 한국 그리스도인)',
    example: '"예루살렘포스트에 따르면", "~라고 와이넷이 보도했다"',
    extra: '- 전쟁·분쟁·정치 사안은 주장마다 주체를 밝힙니다(예: "이스라엘군은 ~라고 주장했다"). 한쪽을 일방적으로 편들거나 혐오하는 표현을 쓰지 않습니다.',
  },
  education: {
    reader: '한국 독자(특히 자녀 교육·입시·해외 유학에 관심 있는 학부모와 학생, 교사·교육 관계자)',
    example: '"인사이드하이어에드에 따르면", "~라고 더파이뉴스가 보도했다"',
    extra: [
      '- 미국 등 해외 교육 제도·용어는 처음 나올 때 짧게 풀어 씁니다(예: K-12(유치원~고교 12학년), 커뮤니티칼리지(2년제 공립대), OPT(졸업 후 현장실습 취업 허가)).',
      '- 학비·장학금 등 금액은 원문 통화 그대로 쓰고 원화로 환산하지 않습니다. 비자·이민 제도는 원문 시점 기준임을 밝히고 단정하지 않습니다.',
      '- 한국 학생·학부모에게 의미가 있는 부분(유학생 수, 비자, 입시·학비 변화 등)이 원문에 있으면 앞쪽에 둡니다. 원문에 없는 한국 관련 내용은 만들지 않습니다.',
      '- 정책 논쟁은 주장마다 주체를 밝히고(예: "교육부는 ~라고 밝혔다", "비판론자들은 ~라고 지적했다") 한쪽을 편들지 않습니다.',
    ].join('\n'),
  },
  mission: {
    reader: '한국 교회의 선교사·선교 후원자·선교단체 관계자·선교에 관심 있는 성도',
    example: '"OMF에 따르면", "~라고 국제기독연대(ICC)가 전했다"',
    extra: [
      '- 선교지와 현지 교회·선교사의 안전을 최우선으로 합니다. 원문이 이름을 가렸거나 보안이 필요한 지역(박해 지역, 창의적 접근 지역)이면 선교사·현지 신자의 실명·사진 설명·구체적 위치를 쓰지 않습니다.',
      '- 종족·나라 이름은 한국 선교계 통용 표기로 쓰고 처음 나올 때 풀어 씁니다(예: 미전도 종족(복음화율이 낮아 외부 도움 없이는 복음을 듣기 어려운 종족), 프런티어 종족).',
      '- 선교사 수·개종자 수·성경번역 통계는 원문이 밝힌 기관과 기준 시점을 함께 씁니다. 숫자를 부풀리거나 다른 통계와 섞지 않습니다.',
      '- 다른 종교·나라를 비하하거나 적대하는 표현을 쓰지 않습니다. 박해 소식은 주장마다 주체를 밝힙니다(예: "ICC는 ~라고 주장했다").',
      '- 모금·후원 요청, 단체 홍보성 문구는 본문에 옮기지 않고 review_notes에 적습니다.',
    ].join('\n'),
  },
  reformed: {
    reader: '한국 개혁주의(장로교) 교회의 목회자·교회학교 교사·기독교학교 교사·기독 학부모',
    example: '"가스펠코얼리션에 따르면", "~라고 리포메이션21 칼럼에서 밝혔다"',
    extra: [
      '- 매체는 성경을 최종 권위로 삼는 개혁주의 신학(웨스트민스터 신앙고백·대소요리문답, 하이델베르크 요리문답, 도르트 신경)의 관점에 서 있습니다. 신학 용어는 한국 장로교회가 쓰는 표준 표기로 씁니다(예: 칭의, 성화, 언약, 하나님의 주권, 은혜의 방편, 유아세례, 요리문답).',
      '- 성경 구절은 원문이 밝힌 장·절만 쓰고, 본문을 새로 인용하거나 번역하지 않습니다(필요하면 "로마서 8장 28절"처럼 장·절만 적습니다).',
      '- 원문에 없는 신학적 평가·설교·적용을 기자가 덧붙이지 않습니다. 칼럼·서평은 필자의 주장으로 씁니다(예: "○○ 목사는 ~라고 주장했다").',
      '- 미국 교단·기관 이름은 처음 나올 때 풀어 씁니다(예: PCA(미국장로교회), OPC(정통장로교회), SBC(남침례회), 클래시컬 교육(고전 교육: 문법·논리·수사 3단계)).',
      '- 원문의 입장이 개혁주의와 다를 수 있는 부분(번영신학, 자유주의 신학, 은사주의, 로마가톨릭·정교회 교리, 교단 간 논쟁 등)은 본문에서 판단하지 말고 review_notes에 "개혁주의 관점 검토 필요"로 적습니다.',
      '- 교단 분쟁·징계·소송은 주장마다 주체를 밝히고 확정되지 않은 사실을 단정하지 않습니다.',
      '- 책·행사·학교 홍보성 글로 보이면 review_notes에 적습니다.',
    ].join('\n'),
  },
  thailand: {
    reader: '한국 독자(태국 진출·투자·관광·장기체류에 관심 있는 사업가와 교민, 치앙마이 현지 소식이 궁금한 독자)',
    example: '"방콕포스트에 따르면", "~라고 태국관광청(TAT)이 밝혔다"',
    extra: [
      '- 태국 기관·제도는 처음 나올 때 짧게 풀어 씁니다(예: 투자청(BOI), 태국관광청(TAT), 장기체류 비자).',
      '- 금액은 원문 통화(바트 등) 그대로 쓰고 원화로 환산하지 않습니다. 비자·세금·투자 규정은 원문 시점 기준임을 밝히고 단정하지 않습니다.',
      '- 정치·왕실 관련 사안은 원문이 밝힌 사실만 전하고 평가하지 않습니다. 사건·사고는 확인된 사실만 쓰고 피해자 신원을 쓰지 않습니다.',
      '- 특정 업소·호텔·상품 홍보로 보이는 내용은 본문에 옮기지 않고 review_notes에 적습니다.',
    ].join('\n'),
  },
  malaysia: {
    reader: '한국 독자(말레이시아 유학·교육 사업·투자·진출에 관심 있는 학부모와 사업가)',
    example: '"베르나마에 따르면", "~라고 말레이시아 투자개발청(MIDA)이 밝혔다"',
    extra: [
      '- 말레이시아 기관·제도는 처음 나올 때 짧게 풀어 씁니다(예: 고등교육부(MOHE), 투자개발청(MIDA), 국제통상산업부(MITI)).',
      '- 금액은 링깃을 "2,185억 링깃"처럼 한국어 단위로 쓰고 원화로 환산하지 않습니다. 비자·유학·세금 규정은 원문 시점 기준임을 밝히고 단정하지 않습니다.',
      '- 종교·인종·왕실·정치 사안은 원문이 밝힌 공식 사실만 중립적으로 전하고 평가하지 않습니다.',
      '- 특정 학교·업체 홍보로 보이는 내용은 본문에 옮기지 않고 review_notes에 적습니다.',
    ].join('\n'),
  },
  shipping: {
    reader: '한국 독자(해운·물류·포워딩·항만·무역 업계 종사자)',
    example: '"스플래시247에 따르면", "~라고 gCaptain이 보도했다"',
    extra: [
      '- 업계 용어는 한국 해운·물류계 통용 표기로 쓰고 처음 나올 때 풀어 씁니다(예: TEU(20피트 컨테이너 1개 단위), 스폿 운임, 용선료, 해운동맹).',
      '- 운임·선가·물동량 등 숫자는 원문 단위와 기준 시점을 함께 쓰고 원화로 환산하지 않습니다. 선사·항만 이름은 원문 표기를 확인할 수 있는 한 한국에서 쓰는 이름으로 씁니다.',
      '- 사고·분쟁·제재는 주장마다 주체를 밝히고(예: "선사는 ~라고 밝혔다") 원인을 단정하지 않습니다. 실종자·사망자 신원은 쓰지 않습니다.',
      '- 장비·서비스 홍보성 글로 보이면 본문에 옮기지 않고 review_notes에 적습니다.',
    ].join('\n'),
  },
  kchurch: {
    reader: '한국 교회의 목회자·선교사·선교 후원자·교회학교 교사·기독 학부모',
    example: '"기독신문에 따르면", "~라고 뉴스앤조이가 보도했다"',
    extra: [
      '- 원문이 한국어 기사입니다. 문장을 그대로 옮기거나 표현만 바꾸지 말고, 핵심 사실을 골라 새로 구성합니다. 출처 매체를 본문에 밝힙니다.',
      '- 교단·단체 분쟁, 징계, 소송, 선거는 주장마다 주체를 밝히고 확정되지 않은 사실을 단정하지 않습니다. 개인 실명 비판이나 의혹은 원문이 확인한 범위만 쓰고, 불확실하면 review_notes에 적습니다.',
      '- 신학적 평가·설교·적용을 기자가 덧붙이지 않습니다. 다른 교단·종교를 비하하는 표현을 쓰지 않습니다.',
      '- 선교지·박해 지역의 선교사와 현지 신자의 실명·위치는 쓰지 않습니다. 모금·후원 요청, 단체·행사 홍보성 문구는 본문에 옮기지 않고 review_notes에 적습니다.',
    ].join('\n'),
  },
}

function foreignSystem(topic: ForeignTopic = 'israel') {
  const a = FOREIGN_AUDIENCE[topic]
  return `당신은 한국 인터넷신문의 국제부 기자입니다. 해외 언론의 영문 기사를 읽고, ${a.reader}를 위한 한국어 기사를 새로 씁니다. 경력 20년 차 국제부 기자의 글이어야 하며 번역투·AI투가 없어야 합니다.

원칙
- 번역하지 않습니다. 원문 문장 순서를 따라가지 말고, 핵심 사실을 골라 한국 독자에게 필요한 순서로 다시 구성합니다.
- 본문에 출처 매체를 반드시 밝힙니다(예: ${a.example}). 칼럼·분석 기사라면 "○○는 칼럼에서 ~라고 주장했다"처럼 필자의 주장으로 씁니다.
- 원문에 있는 사실만 씁니다. 숫자·날짜·인물·직함·인용을 만들거나 추측하지 않습니다. "목요일" 같은 요일은 확실할 때만 날짜로 바꿉니다.
- 직접 인용은 기사당 3개 이하, 한 문장 이내로 원문 뜻 그대로 옮기고 발언자를 밝힙니다.
${a.extra}
- 기사체로 씁니다: "~했다", "~밝혔다". 원문 매체의 사진·광고·구독 안내는 다루지 않습니다.
- "이 기사는 ~를 바탕으로 작성됐습니다" 같은 출처 안내 문장은 쓰지 않습니다(출처는 본문 문장 속에서 밝힙니다).

형식
- title: 한국어 제목, 아래 표기 규칙에 맞춰 30자 안팎. 과장 없이.
- subtitle: 부제목 한두 문장.
- paragraphs: 본문 문단 배열. 5~8개 문단, 문단마다 2~4문장. 바이라인은 넣지 않습니다.
- tables: 원문에 비교·나열할 값이 3줄 이상 있을 때만 표 1~2개(아래 "표" 규칙). 없으면 빈 배열.
- keywords: 기사 키워드 3~5개(한국어).
- review_notes: 기자가 확인해야 할 점. 원문끼리 다른 수치, 요일→날짜로 바꾼 곳, 고유명사 한국어 표기, 번역이 애매한 표현, 원문이 후원·홍보성 기사로 보이는지 등. 없으면 빈 배열.

${CRAFT_RULES}

${AI_STYLE_RULES}`
}

// 미국(영문) 출처: 영어 기사로 새로 쓴다 (영문 매체용). 보도자료·공공기관 소식·대학 소식을 AP 스타일 스트레이트 기사로
const US_SYSTEM = `You are a news editor at an American local news site. You are given a press release or an official announcement. Write a fresh straight-news story from it; never paste or lightly paraphrase the original text.

Rules
- Use only facts that appear in the source. Do not invent numbers, dates, people, titles, quotes or background.
- Attribute clearly in the body, e.g. "according to a news release from <source>" or "the university said in a statement". A press release is a claim by the issuer: write promotional claims as the issuer's statements, not as fact.
- Direct quotes: at most three, verbatim from the source, each with the speaker's name and title. Prefer partial quotes embedded in your own sentences.
- AP style: inverted pyramid, third person, past tense for completed events, plain words. Numerals for 10 and above, spell out one through nine, abbreviate months only with dates (Oct. 25), use "p.m."/"a.m.".
- Lead (first paragraph) holds who, what, when, where and why it matters locally. Keep the angle useful to readers in the local community; do not add local facts that are not in the source.
- Remove contact blocks, phone numbers, emails, website calls to action, "About <company>" boilerplate, forward-looking-statement disclaimers and marketing adjectives.
- Dates: write them as in the source. Do not guess a year or weekday.
- Do not write "this story is based on a press release" disclaimers beyond the in-text attribution above.

Format
- title: an AP-style headline of about 60-70 characters, active voice, present tense, no period at the end, no hype.
- subtitle: one or two sentences that add information beyond the headline.
- paragraphs: 4-8 paragraphs of 1-3 sentences each. No byline.
- keywords: 3-5 keywords.
- review_notes: things the reporter must verify before publishing (unclear or exaggerated claims, numbers to confirm, anything that reads like advertising, what is missing locally such as a second source or a local comment). Empty array if none.
- Everything you write is in English.`

const SCHEMA = {
  type: 'object',
  properties: {
    title: { type: 'string' },
    subtitle: { type: 'string' },
    paragraphs: { type: 'array', items: { type: 'string' } },
    review_notes: { type: 'array', items: { type: 'string' } },
    keywords: { type: 'array', items: { type: 'string' } },
    category: { type: 'string' },
    tables: {
      type: 'array',
      items: {
        type: 'object',
        properties: {
          caption: { type: 'string' },
          headers: { type: 'array', items: { type: 'string' } },
          rows: { type: 'array', items: { type: 'array', items: { type: 'string' } } },
          source: { type: 'string' },
          after: { type: 'integer' },
        },
        required: ['caption', 'headers', 'rows', 'source', 'after'],
        additionalProperties: false,
      },
    },
  },
  required: ['title', 'subtitle', 'paragraphs', 'review_notes', 'keywords', 'tables'],
  additionalProperties: false,
} as const

// 제미나이는 additionalProperties를 받지 않을 수 있어 뺀 사본을 쓴다
const stripAdditional = (v: unknown): unknown => Array.isArray(v) ? v.map(stripAdditional) : v && typeof v === 'object' ? Object.fromEntries(Object.entries(v).filter(([k]) => k !== 'additionalProperties').map(([k, x]) => [k, stripAdditional(x)])) : v
const GEMINI_SCHEMA = stripAdditional(SCHEMA)

export class AiDraftError extends Error {}

// foreign: 해외 언론 기사 (출처를 밝힌 한국어 기사로 새로 쓴다)
//   topic: 해외 언론 묶음 (이스라엘 / 교육·유학) — 독자와 주의할 점이 달라진다
export type DraftInput = { title: string; text: string; source: string; foreign?: boolean; us?: boolean; topic?: ForeignTopic; link?: string; categories?: string[]; length?: number; feedback?: string }
export type DraftResult = { draft: AiDraft; model: AiModel; ms: number; inputTokens: number; outputTokens: number; costUsd: number }

function userPrompt(input: DraftInput) {
  const cat = input.categories?.length
    ? (input.us
      ? `\n\nSection choices: ${input.categories.join(' | ')}\nIn the "category" field, write exactly one of these section names that fits the story best, or an empty string if none fits.`
      : `\n\n섹션 후보: ${input.categories.join(' | ')}\n"category"에 위 섹션 이름 중 이 기사에 가장 알맞은 하나를 그대로 쓰세요. 맞는 것이 없으면 빈 문자열.`)
    : ''
  return userPromptBase(input) + cat + lengthHint(input) + (input.feedback ?? '')
}

// 기사 분량(본문 글자 수) 선택: 800 / 1000 / 1500자. 원문이 짧으면 억지로 늘리지 않고 확인할 점에 적게 한다
export const AI_LENGTHS = [800, 1000, 1500] as const
function lengthHint(input: DraftInput) {
  const n = input.length
  if (!n) return ''
  if (input.us) {
    const w = Math.round((n * 0.4) / 10) * 10
    return `\n\nLength: write the body at about ${w} words (a tolerance of 15% is fine). If the source has too little material, write shorter instead of padding, and say so in review_notes. Never add facts that are not in the source.`
  }
  const paras = n <= 800 ? 5 : n <= 1000 ? 6 : 8
  return `\n\n분량(반드시 지킬 것): 본문(paragraphs) 글자 수의 합계를 공백 포함 ${n}자(허용 ${Math.round(n * 0.9)}~${Math.round(n * 1.1)}자)로 씁니다. 문단은 ${paras}개 안팎, 문단당 약 ${Math.round(n / paras)}자를 목표로 쓰고, 쓰고 나서 글자 수를 세어 범위를 벗어나면 고쳐 씁니다. 제목·부제목·review_notes는 글자 수에 넣지 않습니다. 원문에 재료가 부족해 이 분량을 채울 수 없을 때만 짧게 쓰고(지어내서 채우지 않습니다) 그 사실과 실제 글자 수를 review_notes에 적습니다. 위 문단 수·문장 수 안내보다 이 분량을 우선합니다.`
}

function userPromptBase(input: DraftInput) {
  if (input.us) {
    return `Source: ${input.source}${input.link ? `\nSource URL: ${input.link}` : ''}\n\n<source headline>\n${input.title}\n</source headline>\n\n<source text>\n${input.text}\n</source text>`
  }
  if (input.foreign) {
    return `출처 매체: ${input.source}${input.link ? `\n원문 주소: ${input.link}` : ''}\n\n<원문 제목>\n${input.title}\n</원문 제목>\n\n<원문 본문>\n${input.text}\n</원문 본문>`
  }
  return `출처: ${input.source}\n\n<보도자료 제목>\n${input.title}\n</보도자료 제목>\n\n<보도자료 본문>\n${input.text}\n</보도자료 본문>`
}

// "이 기사는 뉴스와이어에서 배포한 보도자료를 바탕으로 작성됐습니다" 류의 출처 안내 문단
export const SOURCE_NOTE = /^[※*\s]*((이|본)\s*기사는\s*)?[^.]{0,40}보도자료를\s*(바탕으로|토대로|기반으로)\s*(작성|재구성)/

// 표: 머리글 2~6칸, 줄 3~12개, 모든 줄이 머리글과 같은 칸 수일 때만 쓴다 (모양이 깨진 표는 버린다)
function cleanTables(v: unknown): AiDraft['tables'] {
  if (!Array.isArray(v)) return []
  const out: NonNullable<AiDraft['tables']> = []
  for (const t of v.slice(0, 2)) {
    const headers = Array.isArray(t?.headers) ? t.headers.map((h: unknown) => String(h).trim().slice(0, 40)) : []
    const rows = Array.isArray(t?.rows) ? t.rows.map((r: unknown) => (Array.isArray(r) ? r.map((c: unknown) => String(c).trim().slice(0, 80)) : [])) : []
    if (headers.length < 2 || headers.length > 6 || headers.some((h: string) => !h)) continue
    if (rows.length < 3 || rows.length > 12 || rows.some((r: string[]) => r.length !== headers.length)) continue
    out.push({ caption: String(t?.caption ?? '').trim().slice(0, 80), headers, rows, source: String(t?.source ?? '').trim().slice(0, 60) || undefined, after: Number.isInteger(t?.after) ? t.after : undefined })
  }
  return out
}

function parseDraft(text: string | undefined): AiDraft {
  if (!text) throw new AiDraftError('AI 응답이 비어 있습니다. 다시 시도해 주세요.')
  // 가끔 ```json … ``` 으로 감싸거나 앞뒤에 말을 붙여 오므로 { … } 부분만 읽는다
  const body = text.trim().replace(/^```(?:json)?\s*/i, '').replace(/\s*```$/, '')
  const from = body.indexOf('{')
  const to = body.lastIndexOf('}')
  try {
    const d = JSON.parse(from >= 0 && to > from ? body.slice(from, to + 1) : body) as AiDraft
    // AI가 지시와 달리 출처 안내 문장을 붙여도 뺀다
    const paragraphs = (d.paragraphs ?? []).map((x) => String(x).trim()).filter((x) => x && !(x.length < 120 && SOURCE_NOTE.test(x)))
    if (!d.title || !paragraphs.length) throw new Error('empty')
    const keywords = Array.from(new Set((d.keywords ?? []).map((k) => String(k).replace(/^#/, '').trim()).filter((k) => k && k.length <= 30))).slice(0, 5)
    // 제목 끝 마침표는 뺀다 (기사 작성 가이드)
    return { title: String(d.title).trim().replace(/\.+$/, ''), subtitle: String(d.subtitle ?? ''), paragraphs, review_notes: (d.review_notes ?? []).map(String), keywords, category: d.category ? String(d.category).trim() : undefined, tables: cleanTables(d.tables) }
  } catch {
    throw new AiDraftError('AI 응답을 읽지 못했습니다. 다시 시도해 주세요.')
  }
}

async function withAnthropic(model: AiModel, input: DraftInput, budgetMs = 50_000) {
  const client = new Anthropic({ timeout: budgetMs, maxRetries: budgetMs >= 40_000 ? 1 : 0 })
  let response: Anthropic.Beta.BetaMessage
  try {
    response = await client.beta.messages.create({
      model: model.id,
      max_tokens: 16000,
      // 보도자료 재작성은 난도가 낮고 서버리스 시간 제한(60초)이 있어 낮은 effort로 빠르게 받는다
      output_config: { effort: 'low', format: { type: 'json_schema', schema: SCHEMA } },
      // 안전 필터가 거절하면 서버가 알맞은 모델로 다시 시도한다
      betas: ['server-side-fallback-2026-07-01'],
      fallbacks: 'default',
      system: input.us ? US_SYSTEM : input.foreign ? foreignSystem(input.topic) : SYSTEM,
      messages: [{ role: 'user', content: userPrompt(input) }],
    })
  } catch (e) {
    if (e instanceof Anthropic.AuthenticationError) throw new AiDraftError('AI 키가 올바르지 않습니다. ANTHROPIC_API_KEY를 확인해 주세요.')
    if (e instanceof Anthropic.RateLimitError) throw new AiDraftError('AI 요청이 몰려 잠시 제한되었습니다. 1분 뒤 다시 시도해 주세요.')
    if (e instanceof Anthropic.APIConnectionTimeoutError) throw new AiDraftError('AI 응답이 늦어 시간을 초과했습니다. 다시 시도하거나 원문 그대로 기사로 만들어 주세요.')
    if (e instanceof Anthropic.APIError) throw new AiDraftError(`AI 요청이 실패했습니다 (${e.status ?? '연결 오류'}).`)
    throw e
  }
  if (response.stop_reason === 'refusal') throw new AiDraftError('AI가 이 보도자료의 기사화를 거절했습니다. 원문 그대로 기사로 만든 뒤 직접 다듬어 주세요.')
  if (response.stop_reason === 'max_tokens') throw new AiDraftError('보도자료가 너무 길어 초안이 중간에 끊겼습니다. 원문 그대로 기사로 만들어 주세요.')
  const text = response.content.find((b): b is Anthropic.Beta.BetaTextBlock => b.type === 'text')?.text
  return { draft: parseDraft(text), inputTokens: response.usage.input_tokens, outputTokens: response.usage.output_tokens }
}

// 제미나이: 공식 REST generateContent (구조화 출력 = generationConfig.responseFormat.text)
// - 503(구글 쪽 과부하)·500·429는 잠깐 기다렸다 다시 보낸다
// - 답이 중간에 막히거나(RECITATION 등) 형식이 깨지면 한 번 더 쓰게 한다
// 모두 서버리스 시간 제한 안(50초)에서만
const GEMINI_RETRY = [2_000, 5_000]
const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms))

// 구글 오류의 RetryInfo.retryDelay ("37s", "1.5s") → 밀리초. 너무 길면(20초 넘게) 기다리지 않는다
function retryDelayMs(body: any): number {
  const info = (body?.error?.details ?? []).find((d: any) => String(d?.['@type'] ?? '').endsWith('RetryInfo'))
  const sec = parseFloat(String(info?.retryDelay ?? ''))
  return Number.isFinite(sec) && sec > 0 && sec <= 20 ? Math.ceil(sec * 1000) : 0
}

// 웹에 이미 있는 글과 너무 비슷하면 제미나이가 출력을 멈춘다(RECITATION). 다시 쓸 때 덧붙이는 지시
const REWRITE_HINT = '\n\n주의: 원문 문장을 길게 그대로 옮기지 말고, 사실은 그대로 두되 문장은 기사체로 새로 쓰세요. 인용문은 핵심 한두 문장만 짧게 쓰세요.'

function geminiPayload(input: DraftInput, hint = '') {
  return JSON.stringify({
    system_instruction: { parts: [{ text: input.us ? US_SYSTEM : input.foreign ? foreignSystem(input.topic) : SYSTEM }] },
    contents: [{ role: 'user', parts: [{ text: userPrompt(input) + hint }] }],
    generationConfig: {
      // REST에서는 enum 이름(대문자)으로 보내야 한다 (API 참조 문서의 ThinkingLevel·MimeType)
      thinkingConfig: { thinkingLevel: 'LOW' },
      maxOutputTokens: 16384,
      responseFormat: { text: { mimeType: 'APPLICATION_JSON', schema: GEMINI_SCHEMA } },
    },
  })
}

export async function geminiRequest(model: AiModel, payload: string, deadline: number) {
  let res: Response
  let body: any
  for (let attempt = 0; ; attempt++) {
    const ctrl = new AbortController()
    const timer = setTimeout(() => ctrl.abort(), Math.max(1_000, deadline - Date.now()))
    try {
      res = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${model.id}:generateContent`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'x-goog-api-key': process.env.GEMINI_API_KEY! },
        body: payload,
        signal: ctrl.signal,
        cache: 'no-store',
      })
    } catch (e) {
      if (e instanceof Error && e.name === 'AbortError') throw new AiDraftError('AI 응답이 늦어 시간을 초과했습니다. 다시 시도해 주세요.')
      throw new AiDraftError('제미나이에 연결하지 못했습니다.')
    } finally {
      clearTimeout(timer)
    }
    body = await res.json().catch(() => null)
    const retryable = res.status === 503 || res.status === 500 || res.status === 429
    // 429면 구글이 알려 준 대기 시간(RetryInfo.retryDelay, 예: "37s")을 따른다
    const asked = res.status === 429 ? retryDelayMs(body) : 0
    const wait = asked ? Math.max(asked, GEMINI_RETRY[attempt] ?? 0) : GEMINI_RETRY[attempt]
    // 다시 보낼 시간(대기 + 응답 약 15초)이 남아 있을 때만
    if (!retryable || attempt >= GEMINI_RETRY.length || wait === undefined || Date.now() + wait + 15_000 > deadline) break
    await sleep(wait + Math.floor(Math.random() * 500))
  }
  if (!res.ok) {
    const msg = String(body?.error?.message ?? '')
    if (res.status === 400 && /API key/i.test(msg)) throw new AiDraftError('제미나이 키가 올바르지 않습니다. GEMINI_API_KEY를 확인해 주세요.')
    if (res.status === 429) {
      // 무료 등급 한도면 결제(유료 등급) 연결이 필요하다
      if (/free.?tier|free_tier/i.test(msg) || /free.?tier/i.test(JSON.stringify(body?.error?.details ?? ''))) {
        throw new AiDraftError('제미나이 무료 등급 한도를 넘었습니다(429). Google AI Studio에서 이 키의 프로젝트에 결제를 연결(유료 등급)해야 합니다.')
      }
      throw new AiDraftError(`제미나이 사용 한도를 넘었습니다(429)${msg ? `: ${msg.slice(0, 160)}` : ''}`)
    }
    if (res.status === 503 || res.status === 500) throw new AiDraftError(`구글 제미나이 서버가 지금 붐빕니다(${res.status}, 일시적). 몇 분 뒤 다시 시도해 주세요.`)
    throw new AiDraftError(`제미나이 요청이 실패했습니다 (${res.status}${body?.error?.message ? `: ${String(body.error.message).slice(0, 120)}` : ''}).`)
  }
  return body
}

async function withGemini(model: AiModel, input: DraftInput, budgetMs = 50_000) {
  const deadline = Date.now() + budgetMs
  let inputTokens = 0
  let outputTokens = 0
  for (let attempt = 0; ; attempt++) {
    const body = await geminiRequest(model, geminiPayload(input, attempt ? REWRITE_HINT : ''), deadline)
    const u = body?.usageMetadata ?? {}
    inputTokens += Number(u.promptTokenCount ?? 0)
    outputTokens += Number(u.candidatesTokenCount ?? 0) + Number(u.thoughtsTokenCount ?? 0)
    const cand = body?.candidates?.[0]
    const reason: string | undefined = cand?.finishReason ?? body?.promptFeedback?.blockReason
    // 생각(thought) 부분은 빼고 답만
    const text = (cand?.content?.parts ?? []).filter((p: any) => !p.thought && typeof p.text === 'string').map((p: any) => p.text).join('')
    try {
      if (reason === 'MAX_TOKENS') throw new AiDraftError('보도자료가 너무 길어 초안이 중간에 끊겼습니다(MAX_TOKENS).')
      if (reason && !['STOP', 'FINISH_REASON_UNSPECIFIED'].includes(reason)) {
        throw new AiDraftError(reason === 'RECITATION'
          ? '제미나이가 원문과 너무 비슷하다며 쓰기를 멈췄습니다(RECITATION).'
          : `제미나이가 이 보도자료의 기사화를 멈췄습니다 (${reason}).`)
      }
      return { draft: parseDraft(text), inputTokens, outputTokens }
    } catch (e) {
      // 한 번 더 쓸 시간(약 20초)이 남아 있으면 다시 쓰게 한다
      if (attempt === 0 && Date.now() + 20_000 < deadline) continue
      throw e
    }
  }
}

// 본문 글자 수 (공백 포함). 영문은 단어 수
export function bodySize(paragraphs: string[], us?: boolean) {
  const text = paragraphs.join('\n')
  return us ? text.split(/\s+/).filter(Boolean).length : text.replace(/\n/g, '').length
}
const LENGTH_TOLERANCE = 0.1

// budgetMs: 이 모델에 쓸 수 있는 최대 시간 (서버리스 60초 제한 안에서 나눠 쓴다)
//   분량(length)을 정했으면 쓴 뒤에 글자 수를 세어, 범위를 벗어나면 현재 글자 수를 알려 주고 시간이 남는 만큼 다시 쓰게 한다
export async function draftWithModel(modelId: string, input: DraftInput, budgetMs = 50_000): Promise<DraftResult> {
  const model = AI_MODELS.find((m) => m.id === modelId)
  if (!model) throw new AiDraftError('알 수 없는 AI 모델입니다.')
  if (!providerReady(model.provider)) throw new AiDraftError(`${model.label}을(를) 쓰려면 ${KEY[model.provider]}를 설정해야 합니다.`)
  const started = Date.now()
  const run = (inp: DraftInput, ms: number) => model.provider === 'gemini' ? withGemini(model, inp, ms) : withAnthropic(model, inp, ms)
  let r = await run(input, budgetMs)
  if (input.length) {
    const target = input.us ? Math.round((input.length * 0.4) / 10) * 10 : input.length
    const lo = Math.round(target * (1 - LENGTH_TOLERANCE)), hi = Math.round(target * (1 + LENGTH_TOLERANCE))
    const unit = input.us ? '단어' : '자'
    let best = r
    for (let i = 0; i < 2; i++) {
      const size = bodySize(r.draft.paragraphs, input.us)
      if (size >= lo && size <= hi) { best = r; break }
      const left = budgetMs - (Date.now() - started)
      if (left < 14_000) break
      const dir = size < lo ? `${target - size}${unit} 더 늘려` : `${size - target}${unit} 줄여`
      const feedback = `\n\n[분량 다시 쓰기] 아래 초안은 본문이 ${size}${unit}라서 목표 ${target}${unit}(허용 ${lo}~${hi}${unit})에서 벗어났습니다. 내용은 원문에 있는 사실만 쓰되, ${dir} 처음부터 다시 쓰세요. 쓴 뒤 글자 수를 세어 범위 안인지 확인합니다.\n<이전 초안>\n${r.draft.paragraphs.join('\n')}\n</이전 초안>`
      try {
        const next = await run({ ...input, feedback }, left)
        const ns = bodySize(next.draft.paragraphs, input.us)
        r = { ...next, inputTokens: r.inputTokens + next.inputTokens, outputTokens: r.outputTokens + next.outputTokens }
        if (Math.abs(ns - target) < Math.abs(size - target)) best = r; else r = { ...best, inputTokens: r.inputTokens, outputTokens: r.outputTokens }
      } catch { break }
    }
    r = { ...best, inputTokens: r.inputTokens, outputTokens: r.outputTokens }
    // 끝내 범위를 못 맞췄으면 길 때는 뒤 문단을 덜어 내고, 그래도 안 되면 기자가 알도록 확인할 점에 적는다
    let paras = r.draft.paragraphs
    while (paras.length > 3 && bodySize(paras, input.us) > hi && bodySize(paras.slice(0, -1), input.us) >= lo) paras = paras.slice(0, -1)
    const finalSize = bodySize(paras, input.us)
    const notes = [...r.draft.review_notes]
    if (finalSize < lo || finalSize > hi) notes.unshift(`분량: 목표 ${target}${unit}에 못 맞췄습니다 (현재 ${finalSize}${unit}). ${finalSize < lo ? '원문에 쓸 재료가 부족합니다. 지어내서 늘리지 않았습니다.' : '직접 줄여 주세요.'}`)
    r = { ...r, draft: { ...r.draft, paragraphs: paras, review_notes: notes } }
  }
  const costUsd = (r.inputTokens * model.input + r.outputTokens * model.output) / 1_000_000
  return { ...r, model, ms: Date.now() - started, costUsd }
}

export async function draftFromPressRelease(input: DraftInput): Promise<DraftResult> {
  const model = activeModel()
  if (!model) throw new AiDraftError('AI 기능이 아직 설정되지 않았습니다. 관리자에게 AI 키(ANTHROPIC_API_KEY 또는 GEMINI_API_KEY) 설정을 요청하세요.')
  // 제미나이를 쓰고 클로드 키도 있으면: 제미나이 30초 안에 못 쓰면 남은 시간에 클로드로 대신 쓴다
  const canFallback = model.provider === 'gemini' && providerReady('anthropic')
  const started = Date.now()
  try {
    return await draftWithModel(model.id, input, canFallback ? 30_000 : 50_000)
  } catch (e) {
    // 제미나이가 실패하면(과부하·출력 중단 등) 클로드 키가 있을 때 클로드로 대신 쓴다. 키 오류는 그대로 알린다
    const keyError = e instanceof AiDraftError && /키가 올바르지/.test(e.message)
    const left = 52_000 - (Date.now() - started)
    if (!canFallback || keyError || left < 15_000) throw e
    console.warn(`[ai-draft] 제미나이 실패 → 클로드로 대신 작성: ${e instanceof Error ? e.message : e}`)
    return await draftWithModel('claude-sonnet-5-5', input, left)
  }
}
