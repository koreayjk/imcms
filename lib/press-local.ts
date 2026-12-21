// 지자체 보도자료 수집 (안산시 홈페이지, 경기도뉴스포털의 경기도·시군 보도자료)
//   RSS가 없거나 인증키가 필요한 곳이라 게시판 목록 페이지를 읽는다. 목록은 제목·담당부서·날짜·상세 주소를, 상세는 본문 문단과 사진을 돌려준다.
//   서버(수집 크론·보도자료 열기)에서만 쓴다. 요청은 매시간 몇 번뿐이고, 로그인·차단 우회는 하지 않는다 (막히면 그 출처는 건너뛴다)
import type { PressRow } from './press'

export type LocalKind = 'ansan' | 'gnews' | 'pyeongtaek' | 'ntt' | 'board' | 'incheon' | 'seoul' | 'jeju' | 'gyeongbuk'

const decode = (s: string) =>
  s.replace(/&#x([0-9a-f]+);/gi, (_, h) => String.fromCodePoint(parseInt(h, 16)))
    .replace(/&#(\d+);/g, (_, d) => String.fromCodePoint(Number(d)))
    .replace(/&hellip;/g, '…').replace(/&lsquo;|&rsquo;/g, "'").replace(/&ldquo;|&rdquo;/g, '"').replace(/&middot;/g, '·').replace(/&ndash;/g, '–').replace(/&mdash;/g, '—')
    .replace(/&quot;/g, '"').replace(/&#39;|&apos;/g, "'").replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&nbsp;/g, ' ').replace(/&amp;/g, '&')
const text = (html: string) => decode(html.replace(/<[^>]+>/g, ' ')).replace(/\s+/g, ' ').trim()
const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;')

// '2026-11-03' / '2026.11.03' → 한국 시간 정오(날짜만 있는 글은 시각을 정오로 둔다)
function kstDate(s: string): string | null {
  const m = /(\d{4})\s*[-./]\s*(\d{1,2})\s*[-./]\s*(\d{1,2})/.exec(s)
  return m ? new Date(`${m[1]}-${m[2].padStart(2, '0')}-${m[3].padStart(2, '0')}T12:00:00+09:00`).toISOString() : null
}

// 본문 HTML → 문단 (<p>·줄바꿈 단위). 글꼴·색 같은 꾸밈은 모두 버린다
function paragraphs(inner: string): string[] {
  const cleaned = inner.replace(/<(script|style)[\s\S]*?<\/\1>/gi, '').replace(/<img[^>]*>/gi, '').replace(/<p\b[^>]*>(?:\s|&nbsp;|<br\s*\/?>)*<\/p>/gi, '')
  const parts = /<p[\s>]/i.test(cleaned)
    ? Array.from(cleaned.matchAll(/<p\b[^>]*>([\s\S]*?)<\/p>/gi), (m) => m[1]).flatMap((x) => x.split(/(?:<br\s*\/?>\s*){2,}/i))
    : cleaned.split(/<br\s*\/?>|\n\s*\n/i)
  const out = parts.map((p) => text(p)).filter((p) => p.length > 1)
  // <p> 는 거의 비어 있고 글이 <div> 로 나뉜 본문(전주농생명 등)은 <p> 만 읽으면 글이 사라지므로 <div> 끝에서 문단을 나눈다
  if (/<p[\s>]/i.test(cleaned) && out.join('').length < text(cleaned).length * 0.5) {
    return cleaned.split(/<br\s*\/?>|<\/div>|\n\s*\n/i).map((p) => text(p)).filter((p) => p.length > 1)
  }
  return out
}

function build(paras: string[], images: { src: string; alt?: string }[], credit: string) {
  const ps = paras.map((p) => `<p>${esc(p)}</p>`)
  const pics = images.slice(0, 4).map((i) => `<img src="${esc(i.src)}" alt=""><p><em>▲ ${esc(i.alt?.trim() || `사진=${credit} 제공`)}</em></p>`)
  const html = [ps[0], ...pics, ...ps.slice(1)].filter(Boolean).join('')
  return { html, image: images[0]?.src ?? '' }
}

// ───────── 안산시 홈페이지 (보도자료 bbs_code=B0238) ─────────
const ANSAN = 'https://www.ansan.go.kr'

export function parseAnsanList(page: string, code = 'B0238', label = '안산시'): PressRow[] {
  const rows: PressRow[] = []
  for (const tr of page.matchAll(/<tr>([\s\S]*?)<\/tr>/gi)) {
    const b = tr[1]
    const a = /fnGoDetail\(\s*(\d+)\s*\)[^>]*>([\s\S]*?)<\/a>/i.exec(b)
    if (!a) continue
    const title = text(a[2])
    const date = kstDate(/data-field=['"]REGIST_DT['"][^>]*>([\s\S]*?)<\/td>/i.exec(b)?.[1] ?? '')
    const dept = text(/data-field=['"]ADITFIELD1['"][^>]*>([\s\S]*?)<\/td>/i.exec(b)?.[1] ?? '')
    if (!title) continue
    const link = `${ANSAN}/www/common/bbs/selectBbsDetail.do?bbs_code=${code}&bbs_seq=${a[1]}`
    rows.push({ source_key: 'lg-ansan', source_name: `${label} 보도자료`, guid: `lg-ansan:${code}:${a[1]}`, title, link, summary: dept ? `담당부서: ${dept}` : null, body_html: null, published_at: date })
  }
  return rows
}

export function parseAnsanDetail(page: string, label = '안산시') {
  const cell = /<th[^>]*>\s*내용\s*<\/th>\s*<td[^>]*>([\s\S]*?)<\/td>\s*<\/tr>/i.exec(page)?.[1] ?? ''
  if (!cell) return null
  const images = Array.from(cell.matchAll(/<img[^>]+src="([^"]+)"[^>]*>/gi), (m) => ({ src: new URL(decode(m[1]), ANSAN).toString() })).filter((i) => !/ico|btn|icon/i.test(i.src))
  const uniq = images.filter((i, n) => images.findIndex((x) => x.src === i.src) === n)
  const paras = paragraphs(cell.replace(/<div class="p-photo[\s\S]*?<\/div>\s*<\/div>/gi, ''))
  return paras.length ? build(paras, uniq, label) : null
}

// ───────── 경기도뉴스포털 (경기도·시군 보도자료) ─────────
const GNEWS = 'https://gnews.gg.go.kr'

export function parseGnewsList(page: string, key: string, label: string): PressRow[] {
  const rows: PressRow[] = []
  for (const tr of page.matchAll(/<tr[^>]*>([\s\S]*?)<\/tr>/gi)) {
    const b = tr[1]
    const a = /<a[^>]+href="([^"]*brief_gongbo_view\.do[^"]*)"[^>]*>([\s\S]*?)<\/a>/i.exec(b)
    if (!a) continue
    const href = decode(a[1])
    const bs = /BS_CODE=([A-Za-z0-9]+)/.exec(href)?.[1]
    const no = /number=(\d+)/.exec(href)?.[1]
    const title = text(a[2])
    if (!bs || !no || !title) continue
    const dept = text(/<td class="dp[^"]*"[^>]*>([\s\S]*?)<\/td>/i.exec(b)?.[1] ?? '')
    const date = kstDate(/<td class="date"[^>]*>([\s\S]*?)<\/td>/i.exec(b)?.[1] ?? '')
    rows.push({
      source_key: key, source_name: `${dept || label} 보도자료(경기도뉴스포털)`, guid: `${key}:${bs}:${no}`, title,
      link: `${GNEWS}/briefing/brief_gongbo_view.do?BS_CODE=${bs}&number=${no}`, summary: dept ? `담당부서: ${dept}` : null, body_html: null, published_at: date,
    })
  }
  return rows
}

export function parseGnewsDetail(page: string, label = '경기도뉴스포털') {
  const i = page.indexOf('class="postbody"')
  if (i < 0) return null
  // 본문은 postbody 안의 postBody. 첨부(사진 목록)가 시작되기 전까지만 본문으로 본다
  let zone = page.slice(i, i + 200000)
  const cut = zone.search(/fileset26|class="postmenu2|<div class="(?:file|prev|next)/i)
  const bodyZone = cut > 0 ? zone.slice(0, cut) : zone
  const paras = paragraphs(bodyZone)
  const imgs = Array.from(page.matchAll(/data-url="(\/(?:UP_FILES|OP_UPDATA)\/[^"]+\.(?:jpe?g|png))"/gi), (m) => m[1])
  const images = imgs.filter((u, n) => imgs.indexOf(u) === n).map((u) => ({ src: `${GNEWS}${u.split(';')[0].replace(/ /g, '%20')}` }))
  return paras.length ? build(paras, images, label) : null
}

// ───────── 평택시 홈페이지 (보도자료 bcIdx=90) ─────────
//   목록의 제목 링크는 폼 전송처럼 보이지만, 상세는 view.do?bcIdx=90&mid=…&idx=글번호 로 GET 해도 열린다 (본문은 view_cont 칸)
const PYEONGTAEK = 'https://www.pyeongtaek.go.kr'
export const PYEONGTAEK_LIST = `${PYEONGTAEK}/pyeongtaek/board/post/list.do?bcIdx=90&mid=0402010000`

export function parsePyeongtaekList(page: string): PressRow[] {
  const rows: PressRow[] = []
  for (const li of page.matchAll(/<li[^>]*>\s*<a[^>]+data-req-get-p-idx="(\d+)"[^>]*>([\s\S]*?)<\/a>\s*<\/li>/gi)) {
    const id = li[1]
    const b = li[2]
    const title = text(/<span class="list_title">([\s\S]*?)<\/span>/i.exec(b)?.[1] ?? '')
    if (!title) continue
    const date = kstDate(/<span class="list_data">[\s\S]*?(\d{4}[-.]\d{2}[-.]\d{2})/i.exec(b)?.[1] ?? '')
    // 요약 앞의 "2026. 11. 3. 부서 031-… 담당자 031-…" 같은 머리말은 뺀다
    let summary = text(/<span class="list_txt">([\s\S]*?)<\/span>/i.exec(b)?.[1] ?? '')
    const at = summary.indexOf(title.slice(0, 6))
    if (at > 0) summary = summary.slice(at)
    rows.push({ source_key: 'lg-pyeongtaek', source_name: '평택시 보도자료', guid: `lg-pyeongtaek:${id}`, title, link: `${PYEONGTAEK}/pyeongtaek/board/post/view.do?bcIdx=90&mid=0402010000&idx=${id}`, summary: summary.slice(0, 400) || null, body_html: null, published_at: date })
  }
  return rows
}

// ───────── 표준 게시판형 (selectBbsNttList.do) — 충북·서산·영월·동두천·양평·은평·영등포 등 ─────────
//   목록 주소만 다르고 목록 모양(./selectBbsNttView.do?key=…&bbsNo=…&nttNo=…)이 같다. 상세의 본문 칸 이름만 사이트마다 달라 여러 이름을 차례로 찾는다
export function parseNttList(page: string, key: string, label: string, listUrl: string): PressRow[] {
  const rows: PressRow[] = []
  for (const tr of page.matchAll(/<tr[^>]*>([\s\S]*?)<\/tr>/gi)) {
    const b = tr[1]
    const a = /<a[^>]+href="([^"]*selectBbsNttView\.do[^"]*)"[^>]*>([\s\S]*?)<\/a>/i.exec(b)
    if (!a) continue
    const href = decode(a[1])
    const ntt = /nttNo=(\d+)/.exec(href)?.[1]
    const bbs = /bbsNo=(\d+)/.exec(href)?.[1]
    const k = /[?&]key=(\d+)/.exec(href)?.[1]
    const title = text(a[2])
    if (!ntt || !bbs || !k || !title) continue
    const date = kstDate(/<time[^>]*datetime="([^"]+)"/i.exec(b)?.[1] ?? /(\d{4}[-.]\d{2}[-.]\d{2})/.exec(text(b))?.[1] ?? '')
    const link = new URL(`./selectBbsNttView.do?key=${k}&bbsNo=${bbs}&nttNo=${ntt}`, listUrl).toString()
    rows.push({ source_key: key, source_name: label, guid: `${key}:${bbs}:${ntt}`, title, link, summary: null, body_html: null, published_at: date })
  }
  if (rows.length) return rows
  // 표가 아니라 사진 카드(<li class="p-media">·post_title)로 된 목록: 이 게시판(bbsNo)의 글 링크만 읽는다
  const listBbs = /[?&]bbsNo=(\d+)/.exec(listUrl)?.[1]
  const seen = new Set<string>()
  const anchors = Array.from(page.matchAll(/<a\b[^>]*href="([^"]*selectBbsNttView\.do[^"]*)"[^>]*>([\s\S]*?)<\/a>/gi))
  for (const m of anchors) {
    const href = decode(m[1])
    const ntt = /nttNo=(\d+)/.exec(href)?.[1]
    const bbs = /bbsNo=(\d+)/.exec(href)?.[1]
    const k = /[?&]key=(\d+)/.exec(href)?.[1]
    if (!ntt || !bbs || !k || seen.has(ntt) || (listBbs && bbs !== listBbs) || /fact_text/.test(m[0].slice(0, 200))) continue
    const inner = m[2]
    const alt = /<img[^>]+alt="([^"]*)"/i.exec(inner)?.[1]?.replace(/\s*이미지\s*$/, '')
    const title = text(/<span[^>]+class="[^"]*(?:post_title|p-media__title|title)[^"]*"[^>]*>([\s\S]*?)<\/span>/i.exec(inner)?.[1] ?? '') || text(/<(?:strong|h\d)[^>]*>([\s\S]*?)<\/(?:strong|h\d)>/i.exec(inner)?.[1] ?? '') || text(alt ?? '') || text(inner)
    if (!title || title.length < 4) continue
    seen.add(ntt)
    const tail = page.slice((m.index ?? 0) + m[0].length, (m.index ?? 0) + m[0].length + 600)
    const date = kstDate(/(\d{4}[-./]\d{2}[-./]\d{2})/.exec(text(inner))?.[1] ?? /(\d{4}[-./]\d{2}[-./]\d{2})/.exec(text(tail))?.[1] ?? '')
    rows.push({ source_key: key, source_name: label, guid: `${key}:${bbs}:${ntt}`, title, link: new URL(`./selectBbsNttView.do?key=${k}&bbsNo=${bbs}&nttNo=${ntt}`, listUrl).toString(), summary: null, body_html: null, published_at: date })
  }
  return rows
}

export function parseNttDetail(page: string, base: string, label: string) {
  // 본문 칸이 div·td 가 아니라 표의 한 줄(<tr class="p-table__content">, 김포시)인 사이트도 있다
  const m = /<(div|td|tr)[^>]*class="[^"]*\b(?:contenttext|bbs_content|p-table__content|viewcontent|view_content|nttCn)\b[^"]*"[^>]*>([\s\S]*?)<\/\1>/i.exec(page)
  if (!m) return null
  // 화면에 안 보이는 접근성 안내(예: '이미지 확대보기')는 본문이 아니다
  const inner = m[2].replace(/<span class="skip">[\s\S]*?<\/span>/gi, '')
  const imgs = Array.from(inner.matchAll(/<img[^>]+src="([^"]+)"[^>]*>/gi), (x) => { try { return new URL(decode(x[1]), base).toString() } catch { return '' } })
    .filter((u) => /^https?:\/\//.test(u) && !/ico|btn|icon|blank|kogl|opentype|codetype/i.test(u))
  const uniq = imgs.filter((u, n) => imgs.indexOf(u) === n).map((src) => ({ src }))
  const paras = paragraphs(inner.replace(/&nbsp;/gi, ' '))
  return paras.length ? build(paras, uniq, label) : null
}

// ───────── 사이트마다 모양이 다른 게시판 (서울 중랑구·마포구 등) ─────────
//   표(<tr>) 목록에서 글 주소 규칙(href)에 맞는 링크를 제목으로 읽고, 상세는 본문 칸(body)만 읽는다. 사이트별 규칙은 아래 BOARDS 에 둔다
//   image: 본문 칸 밖에 있는 대표 사진의 주소(첫 번째 묶음)
//   button: 목록의 제목이 <a href> 가 아니라 <button onclick="fn_search_detail('글번호')"> 인 게시판 (id 규칙은 그 button 태그 전체에 적용한다)
//   title: 목록 제목 칸을 따로 지정한다 (카드·표에서 링크 안에 요약·날짜가 함께 있을 때)
type BoardCfg = { id: RegExp; link: (id: string, origin: string) => string; body: RegExp; image?: RegExp; button?: boolean; form?: boolean; title?: RegExp }

// 시설관리공단·재단이 쓰는 'fmcs' 홈페이지 틀: 목록은 /fmcs/게시판번호, 글은 ?action=read&action-value=32자리 값 (GET 으로 열리고 값은 세션과 상관없이 같다)
//   본문은 board_content 칸 (양천은 그 안에 한글(hwp) 칸이 한 겹 더 있다). 첨부(PDF·스캔 사진)만 있는 글은 본문이 비어 읽히지 않는다
const fmcsBoard = (no: number, extra: Partial<BoardCfg> = {}): BoardCfg => ({
  id: /action-value=([0-9a-f]{32})/,
  link: (id, o) => `${o}/fmcs/${no}?action=read&action-value=${id}`,
  body: /<div class="board_content content_editor">([\s\S]*?)<\/div>\s*(?:<iframe\b|<script\b|<\/td>|<div class="(?:brdBot|btn_wrap|hisco_table)|<\/div>)/i,
  ...extra,
})
// 경기도 공공기관들이 쓰는 'BBSMSTR' 게시판: 목록 제목은 button(fn_search_detail), 글은 view.do?nttId=글번호 로 GET 해도 열린다
const bbsmstrView = (bbs: string, title: RegExp): BoardCfg => ({
  id: /fn_search_detail\('([A-Za-z0-9]+)'\)/,
  link: (id, o) => `${o}/bbs/${bbs}/view.do?nttId=${id}`,
  body: /<div class="board-view__contents-inner">([\s\S]*?)(?=<div class="board-view__file">)/i,
  button: true,
  title,
})
// 종로구시설관리공단·화성시문화관광재단: fmcs 와 같은 글 주소 규칙(?action=read&action-value=…)에 게시판 경로만 다르다
const fmcsAt = (path: string): BoardCfg => ({
  id: /action-value=([0-9a-f]{32})/,
  link: (id, o) => `${o}${path}?action=read&action-value=${id}`,
  body: /<div class="board_content content_editor">([\s\S]*?)<\/div>\s*(?:<iframe\b|<script\b|<\/td>|<div class="(?:brdBot|btn_wrap|hisco_table)|<\/div>)/i,
})
// 인천 .jsp 틀(bbsMsgDetail.do): 목록 제목 링크의 msg_seq 로 상세를 연다. 본문은 detail_con 안의 con 칸 (사진 칸이 앞에 있다)
const bbsMsgView = (path: string, bcd: string): BoardCfg => ({
  id: new RegExp(`bbsMsgDetail\\.do\\?msg_seq=(\\d+)&bcd=${bcd}`),
  link: (id, o) => `${o}${path}?msg_seq=${id}&bcd=${bcd}`,
  body: /<div class="con">([\s\S]*?)<\/div>\s*<p class="(?:btnBox|openNuri)">/i,
})
// 그누보드: 글 주소 board.php?bo_table=게시판&wr_id=글번호
const gnuboard = (table: string, body: RegExp): BoardCfg => ({
  id: new RegExp(`bo_table=${table}&wr_id=(\\d+)`),
  link: (id, o) => `${o}/bbs/board.php?bo_table=${table}&wr_id=${id}`,
  body,
})
export const BOARDS: Record<string, BoardCfg> = {
  // 평택시: 상세 본문은 view_cont 칸 (맨 앞 사진 + mT10 칸의 글). 본문 첫머리의 부서·전화번호 줄은 AI가 기사로 쓸 때 걸러진다
  'lg-pyeongtaek': {
    id: /idx=(\d+)/,
    link: (id, o) => `${o}/pyeongtaek/board/post/view.do?bcIdx=90&mid=0402010000&idx=${id}`,
    body: /<div class="view_cont">([\s\S]*?)<\/div>\s*<\/div>\s*<dl class="view_file">|<div class="view_cont">([\s\S]*?)<\/div>\s*<dl class="view_file">/i,
  },
  // 안성시: 시정소식 > 보도자료. 목록은 표(제목 링크 onclick=boardView('1','ID')), 상세는 GET 으로 열리고 본문은 view_cont 칸(사진은 imgSaeolViewer.do 주소)
  'lg-anseong': {
    id: /boardView\('\d+',\s*'(\d+)'/,
    link: (id, o) => `${o}/portal/saeol/newsView.do?newsEpctNo=${id}&mId=0502010100`,
    body: /<div class="view_cont">([\s\S]*?)<\/div>\s*<dl class="view_file">/i,
  },
  // 창원특례시: 보도자료 게시판(10432.web). 목록은 카드형(제목은 strong.t1, 링크 ?gcode=1011&idx=ID&amode=view), 상세 본문은 substance 칸
  //   앞쪽의 사진 갤러리(작은 사진 여러 장)는 건너뛰고 본문 글만 읽고, 대표 사진은 갤러리의 큰 사진(s=1200x1200)을 쓴다
  'lg-changwon': {
    id: /idx=(\d+)&(?:amp;)?amode=view/,
    link: (id, o) => `${o}/cwportal/10310/10429/10432.web?gcode=1011&idx=${id}&amode=view`,
    body: /<div class="substance">(?:[\s\S]*?jQchangePic3[^<]*<\/script>)?([\s\S]*?)<\/div>\s*<!-- \/\/substance -->/i,
    image: /href="(\/cwportal\/cmsfile\/image\.do\?idx=\d+&amp;s=1200x1200[^"]*)"/i,
  },
  // 청양군: 목록은 카드형(제목은 strong.subject), 상세는 사진 칸과 본문 칸이 따로다 (사진 주소의 ;jsessionid=… 는 뺀다)
  'lg-cheongyang': {
    id: /BBSMSTR_000000000064\/selectBoardArticle\.do[^"]*?nttId=(\d+)/,
    link: (id, o) => `${o}/cop/bbs/BBSMSTR_000000000064/selectBoardArticle.do?nttId=${id}`,
    body: /<\/script>\s*<\/td>\s*<\/tr>\s*<tr>\s*<td colspan="6">([\s\S]*?)<\/td>/i,
    image: /<img[^>]+src='([^']*getImage\.do[^']*)'/i,
  },
  // 고양시: 목록 제목 링크는 onclick=fnView('1090','ID',…) 형이고, 상세는 webView(PC용) 칸 (바로 뒤에 mobileView 칸이 이어진다)
  'lg-goyang': {
    id: /fnView\('1090',\s*'(\d+)'/,
    link: (id, o) => `${o}/news/user/bbs/BD_selectBbs.do?q_bbsCode=1090&q_bbscttSn=${id}`,
    body: /<div id="webView"[^>]*>([\s\S]*?)<\/div>\s*<div id="mobileView"/i,
  },
  // 청주시: 시정소식 > 새소식 (bbsNo=40). 상세 본문은 board_text_td 칸
  'lg-cheongju': {
    id: /selectBbsNttView\.do\?[^"]*nttNo=(\d+)/,
    link: (id, o) => `${o}/www/selectBbsNttView.do?key=23485&bbsNo=40&nttNo=${id}`,
    body: /<td class="board_text_td">([\s\S]*?)<\/td>/i,
  },
  // 보령시: 보도자료 목록 view.do?mgtno=ID, 상세 본문은 word-break 칸
  'lg-boryeong': {
    id: /view\.do\?mgtno=(\d+)/,
    link: (id, o) => `${o}/prog/eminwon/kor/AA/sub04_02/view.do?mgtno=${id}`,
    body: /<td style="word-break:break-all;"[^>]*>([\s\S]*?)<\/td>/i,
  },
  'lg-jungnang': {
    id: /\/portal\/bbs\/view\/B0000151\/(\d+)\.do/,
    link: (id, o) => `${o}/portal/bbs/view/B0000151/${id}.do?menuNo=200474`,
    body: /<div[^>]*id="dbdata"[^>]*>([\s\S]*?)<\/div>/i,
  },
  'lg-chungnam': {
    id: /cnapcPress\/view\.do\?nttId=(\d+)/,
    link: (id, o) => `${o}/cnportal/cnapcPressList/cnapcPress/view.do?nttId=${id}&menuNo=500498`,
    body: /<div class="board-view-inner">\s*<div class="content">([\s\S]*?)<\/div>/i,
  },
  'lg-seoul': {
    id: /nttNo=(\d+)/,
    link: (id, o) => `${o}/news/news_report.do?bbsNo=158&nttNo=${id}`,
    body: /<div id="scrabArea"[^>]*>([\s\S]*?)<\/div>/i,
  },
  'lg-incheon': {
    id: /\/IC010205\/view\?repSeq=([A-Z0-9_]+)/,
    link: (id, o) => `${o}/IC010205/view?repSeq=${id}`,
    body: /<div[^>]*class="[^"]*board-view-contents[^"]*"[^>]*>([\s\S]*?)<\/div>/i,
  },
  'lg-daejeon': {
    id: /boardNormalView\.do\?[^"]*ntatcSeq=(\d+)/,
    link: (id, o) => `${o}/drh/board/boardNormalView.do?boardId=normal_0189&menuSeq=1632&ntatcSeq=${id}`,
    body: /<div class="board_txt">([\s\S]*?)(?=<\/div>\s*<\/div>\s*(?:<!--[\s\S]*?-->\s*)?<div class="kogl_type")/i,
  },
  'lg-ulsan-donggu': {
    id: /selectBoardArticle\.do\?bbsId=BBSMSTR_000000000322&nttId=(\d+)/,
    link: (id, o) => `${o}/cop/bbs/selectBoardArticle.do?bbsId=BBSMSTR_000000000322&nttId=${id}`,
    body: /<div class="bbs_detail_content">([\s\S]*?)(?:<!--\[data-hwpjson\]|<\/div>)/i,
  },
  'lg-uiwang': {
    id: /\/UWKORINFO0201\/(\d+)\//,
    link: (id, o) => `${o}/UWKORINFO0201/${id}/`,
    body: /<div class="txtWrap">([\s\S]*?)<div class="bbs-nav">/i,
  },
  'lg-muan': {
    id: /report\?idx=(\d+)&mode=view/,
    link: (id, o) => `${o}/www/openmuan/new/report/report?idx=${id}&mode=view`,
    body: /<div class="board_cont">([\s\S]*?)(?=<\/div>\s*<\/div>\s*<!-- 버튼)/i,
  },
  'lg-dangjin': {
    id: /BBSMSTR_000000000014\/selectBoardArticle\.do\?nttId=(\d+)/,
    link: (id, o) => `${o}/cop/bbs/BBSMSTR_000000000014/selectBoardArticle.do?nttId=${id}`,
    body: /<div class="bbs_detail_cont">([\s\S]*?)<\/div>/i,
  },
  'lg-namdong': {
    id: /bbsMsgDetail\.do\?msg_seq=(\d+)&bcd=press_release/,
    link: (id, o) => `${o}/main/bbs/bbsMsgDetail.do?msg_seq=${id}&bcd=press_release`,
    body: /<div class="detail">([\s\S]*?)<\/div>/i,
  },
  'lg-bupyeong': {
    id: /bbsMsgDetail\.do\?msg_seq=(\d+)&bcd=report/,
    link: (id, o) => `${o}/bbs/bbsMsgDetail.do?msg_seq=${id}&bcd=report`,
    body: /<div class="detail">([\s\S]*?)<\/div>/i,
  },
  'lg-michuhol': {
    id: /view\.do\?sq=(\d+)&board_code=news_item/,
    link: (id, o) => `${o}/main/board/view.do?sq=${id}&board_code=news_item`,
    body: /<div class="content editor_content">\s*(?:<div class="content editor_content">)?([\s\S]*?)<\/div>/i,   // 사이트가 한 겹으로 바꾼 뒤에도 읽도록 두 겹은 있어도 없어도 된다
  },
  'lg-gwangjin': {
    id: /B0000002\/view\.do\?nttId=(\d+)/,
    link: (id, o) => `${o}/portal/bbs/B0000002/view.do?nttId=${id}&menuNo=200191`,
    body: /<div id="dbData"[^>]*>([\s\S]*?)<\/div>/i,
  },
  'lg-gangseo': {
    id: /\/gs040201\/(\d+)/,
    link: (id, o) => `${o}/gs040201/${id}`,
    body: /<div class="view-content"[^>]*>([\s\S]*?)<div class="board-page-wrap">/i,
  },
  'lg-dongjak': {
    id: /B0000171\/view\.do\?nttId=(\d+)/,
    link: (id, o) => `${o}/portal/bbs/B0000171/view.do?nttId=${id}&menuNo=200647`,
    body: /<div class="dbData">([\s\S]*?)<\/div>/i,
  },
  'lg-mokpo': {
    id: /report_material\?idx=(\d+)&mode=view/,
    link: (id, o) => `${o}/www/mokpo_news/press_release/report_material?idx=${id}&mode=view`,
    body: /<div class="text_viewbox">([\s\S]*?)<\/div>/i,
  },
  'lg-naju': {
    id: /coverage\?idx=(\d+)&mode=view/,
    link: (id, o) => `${o}/www/administration/reporting/coverage?idx=${id}&mode=view`,
    body: /<div class='view_box' id='con_ko'>([\s\S]*?)<\/div>/i,
  },
  'lg-chuncheon': {
    id: /press-release\/\?bbsId=BBSMSTR_000000000335&nttId=(\d+)/,
    link: (id, o) => `${o}/mayor/newsroom/press-release/?bbsId=BBSMSTR_000000000335&nttId=${id}&flag=view`,
    body: /<div class="board-view-con">([\s\S]*?)<div class="contents-bottom/i,
  },
  'lg-gwangsan': {
    id: /boardView\.do\?pageId=www16&boardId=REPORT_NEW&seq=(\d+)/,
    link: (id, o) => `${o}/boardView.do?pageId=www16&boardId=REPORT_NEW&seq=${id}&movePage=1`,
    body: /<div class="boardContents[^"]*">([\s\S]*?)<\/div>/i,
  },
  'lg-nowon': {
    id: /opView\('(\d+)'\)/,
    link: (id, o) => `${o}/www/user/bbs/BD_selectBbs.do?q_bbsCode=1027&q_bbscttSn=${id}`,
    body: /<div class="article-body">([\s\S]*?)<div class="article-view-btn">/i,
  },
  'lg-paju': {
    id: /jsView\('1023',\s*'(\d+)'/,
    link: (id, o) => `${o}/user/board/BD_board.view.do?seq=${id}&bbsCd=1023`,
    body: /<div class="article-body">([\s\S]*?)(?=<div id="content-info"|<div class="article-view-btn">)/i,
  },
  'lg-jongno': {
    id: /viewMove\('(\d+)'\)/,
    link: (id, o) => `${o}/portal/bbs/selectBoardArticle.do?bbsId=BBSMSTR_000000001618&menuNo=388338&menuId=388338&nttId=${id}`,
    body: /<td[^>]*>((?:(?!<td)[\s\S])*?)<div data-hjsonver=/i,
  },
  'lg-yeongdo': {
    id: /idx=(\d+)&amode=view/,
    link: (id, o) => `${o}/00000/00007/00011.web?gcode=1027&idx=${id}&amode=view&`,
    body: /<div class="substanceautolink">([\s\S]*?)<\/div>/i,
  },
  'lg-jinju': {
    id: /idx=(\d+)&amode=view/,
    link: (id, o) => `${o}/00138.web?gcode=1004&idx=${id}&amode=view&`,
    body: /<div class="substanceautolink">([\s\S]*?)<\/div>/i,
  },
  'lg-seongnam': {
    id: /fn_move_form\('(\d+)'\)/,
    link: (id, o) => `${o}/bbs010501/${id}`,
    body: /<div class="board-view-content">([\s\S]*?)<\/div>/i,
  },
  'lg-yangcheon': {
    id: /doBbsFView\('290','(\d+)'/,
    link: (id, o) => `${o}/site/yangcheon/ex/bbs/View.do?cbIdx=290&bcIdx=${id}`,
    // 본문이 따로 없고 공유용 메타(og:description)에 전문이 들어 있다 (문단 구분은 &amp;nbsp;)
    body: /<meta id="mtTitle"[^>]*>\s*<meta property="og:description" content="([^"]*)"/i,
  },
  'lg-ulju': {
    id: /goTo\.view\('list','(\d+)'/,
    link: (id, o) => `${o}/ulju/bbs/view.do?ptIdx=146&mId=0404020000&bIdx=${id}`,
    body: /<div class="view_cont[^"]*">\s*<div class="mT10">([\s\S]*?)<\/div>/i,
  },
  'lg-gimhae': {
    id: /idx=(\d+)&amode=view/,
    link: (id, o) => `${o}/03360/00023/00025.web?gcode=1172&idx=${id}&amode=view&`,
    body: /(?:<div class="substanceautolink">|\*\]\]>\*\/<\/script>)([\s\S]*?)<\/div>/i,
  },
  'lg-seocho': {
    id: /View\.do\?cbIdx=61&bcIdx=(\d+)/,
    link: (id, o) => `${o}/site/seocho/ex/bbs/View.do?cbIdx=61&bcIdx=${id}`,
    body: /<div class="view_contents">([\s\S]*?)<\/div>/i,
  },
  'lg-gangnam': {
    id: /\/B_000031\/(\d+)\/view\.do/,
    link: (id, o) => `${o}/board/B_000031/${id}/view.do?mid=ID01_0313`,
    body: /<div class="post-content">([\s\S]*?)<\/div>/i,
  },
  'lg-gangdong': {
    id: /\/web\/newportal\/press\/(\d+)/,
    link: (id, o) => `${o}/web/newportal/press/${id}`,
    body: /<td colspan="4" style="border-left:0px">([\s\S]*?)<\/td>/i,
  },
  'lg-seo-incheon': {
    id: /bbsMsgDetail\.do\?msg_seq=(\d+)&bcd=report/,
    link: (id, o) => `${o}/open_content/main/bbs/bbsMsgDetail.do?msg_seq=${id}&bcd=report`,
    body: /<div class="con">([\s\S]*?)<\/div>/i,
  },
  'lg-ganghwa': {
    id: /bbsMsgDetail\.do\?msg_seq=(\d+)&bcd=report/,
    link: (id, o) => `${o}/open_content/main/bbs/bbsMsgDetail.do?msg_seq=${id}&bcd=report`,
    body: /<div class="con">([\s\S]*?)<\/div>/i,
  },
  'lg-yeonsu': {
    id: /report\.asp\?page=v&gotopage=\d+&seq=(\d+)/,
    link: (id, o) => `${o}/main/community/notify/report.asp?page=v&gotopage=1&seq=${id}`,
    body: /<div class="con">([\s\S]*?)<\/div>/i,
  },
  'lg-suwon': {
    id: /jsView\('1043',\s*'(\d+)'/,
    link: (id, o) => `${o}/web/board/BD_board.view.do?seq=${id}&bbsCd=1043`,
    // 본문 칸(fulltext) 안에 보도일시·담당자 표(<table>)가 들어 있어 첫 </td>에서 끊으면 제목 두 줄만 읽힌다.
    // 그래서 본문 칸 끝(</div></td></tr>)까지 읽고, 그 모양이 아니면 예전 방식으로 읽는다
    body: /<td[^>]*class="p-table__content[^"]*fulltext[^"]*"[^>]*>([\s\S]*?)<\/div>\s*<\/td>\s*<\/tr>|<td[^>]*class="p-table__content[^"]*"[^>]*>([\s\S]*?)<\/td>/i,
    // 사진은 첨부파일로만 있다: 첨부 미리보기 주소(.jpg·.png)의 첫 번째
    image: /goSynapViewerCall\('(https?:\/\/www\.suwon\.go\.kr\/common-upload\/upload\/board\/[^']+\.(?:jpe?g|png))'/i,
  },
  'lg-gwangmyeong': {
    id: /opView\('(\d+)'\)/,
    link: (id, o) => `${o}/pt/user/bbs/BD_selectBbs.do?q_bbsCode=2606&q_bbscttSn=${id}`,
    body: /<div class="nvcon-box">([\s\S]*?)<\/div>/i,
  },
  'lg-jeju': {
    id: /act=view&seq=(\d+)/,
    link: (id, o) => `${o}/news/bodo/list.htm?act=view&seq=${id}`,
    body: /<div id="articleContents"[^>]*>([\s\S]*?)<\/div>\s*<div class="news-info">/i,
  },
  'lg-mapo': {
    id: /\/site\/main\/board\/press\/(\d+)/,
    link: (id, o) => `${o}/site/main/board/press/${id}`,
    body: /<div[^>]*class="[^"]*bbs_view_body[^"]*"[^>]*>([\s\S]*?)<\/div>/i,
  },
  // ───── 지자체 산하 공공기관 (조사표 public_org_survey, 2026-12) ─────
  // 서울 노원구·은평구·양천구시설관리공단과 화성시여성가족청소년재단: fmcs 틀 (보도자료 게시판 번호만 다르다)
  //   (중구시설관리공단 fmcs/401 은 글이 PDF 첨부뿐이라 본문이 없어 뺐다)
  'lg-pub-nowon-fmc': fmcsBoard(134),
  'lg-pub-yangcheon-fmc': fmcsBoard(103),
  // 화성시여성가족청소년재단: 목록이 사진 카드(제목은 top_txt 칸)
  'lg-pub-hswf': fmcsBoard(480, { title: /<div class="top_txt">\s*<span>([\s\S]*?)<\/span>/i }),
  // 화성산업진흥원(표, 제목 strong.board__subject-text)·차세대융합기술연구원(카드, 제목 strong.bbs__title)
  'lg-pub-hsbiz': bbsmstrView('BBSMSTR_000000000059', /<strong class="board__subject-text">([\s\S]*?)<\/strong>/i),
  'lg-pub-aict': bbsmstrView('BBSMSTR_000000000002', /<strong class="bbs__title">([\s\S]*?)<\/strong>/i),
  // 같은 .do 게시판 계열 (서울·경기 공사·공단·재단). 모두 GET 으로 상세가 열리고, 본문 칸 이름만 사이트마다 다르다. 사진·첨부만 올리는 글은 본문이 비어 제목만 들어온다
  //   서울교통공사: 상세는 board.do?menuIdx=547&bbsIdx=글번호, 본문은 textarea-area
  'lg-pub-seoulmetro': {
    id: /bbsIdx=(\d+)/, link: (id, o) => `${o}/kr/board.do?menuIdx=547&bbsIdx=${id}`,
    body: /<div class="textarea-area"[^>]*>([\s\S]*?)<\/div>\s*<div class="survey">/i,
  },
  'lg-pub-happysd': {
    id: /view\.do\?seq=(\d+)/, link: (id, o) => `${o}/brd/m_14/view.do?seq=${id}`,
    body: /<div class="list_cont cont">([\s\S]*?)<\/div>\s*<\/li>\s*<\/ul>\s*<div class="btn_wrap">/i,
  },
  //   강남구도시관리공단: 목록은 카드(javascript:view('글번호')), 상세는 view.do?boardId=글번호. 본문 맨 앞 'MP3 안내' 문장은 뺀다
  'lg-pub-gncity': {
    id: /javascript:view\('(\d+)'\)/, link: (id, o) => `${o}/gncity/bbs/BMSR00054/view.do?boardId=${id}&menuNo=200209`,
    body: /<div class="board-view__item">\s*(?:<p class="mb30">[\s\S]*?<\/p>)?([\s\S]*?)<\/div>\s*<div class="d-flex justify-content-center mt30">/i,
    title: /<div class="info">\s*<p>([\s\S]*?)<\/p>/i,
  },
  'lg-pub-gtrans': {
    id: /view\.do\?article_seq=(\d+)/, link: (id, o) => `${o}/web/lay1/bbs/S1T399C504/A/16/view.do?article_seq=${id}`,
    body: /<div class="board__content">([\s\S]*?)<\/div>\s*<\/div>\s*<div class="btn-wrap/i,
  },
  //   안산도시공사: 목록은 fnDetail('글번호') (폼 전송이지만 bbsDetail.do?bbsIdx= 로 GET 해도 열린다). 본문은 한글(hwp) 편집기 칸이라 앞의 JSON 주석은 문단 읽기에서 걸러진다
  'lg-pub-ansanuc': {
    id: /fnDetail\('(\d+)'\)/, link: (id, o) => `${o}/homenew/12007/20316/bbsDetail.do?bbsIdx=${id}`,
    body: /<div id="hwpEditorBoardContent"[^>]*>([\s\S]*?)<\/div>\s*<\/div>\s*<!--BaordView E-->/i,
  },
  'lg-pub-hu': {
    id: /opView\('(\d+)'\)/, link: (id, o) => `${o}/user/bbs/BD_selectBbs.do?q_bbsCode=1006&q_bbscttSn=${id}`,
    body: /<td class="contents" colspan="6">([\s\S]*?)<\/td>\s*<\/tr>\s*<\/tbody>/i,
  },
  'lg-pub-ddcsiseol': {
    id: /\.\/(\d+)\/board_view\.do/, link: (id, o) => `${o}/main/board/13/${id}/board_view.do`,
    body: /<div class="cont">([\s\S]*?)<\/div>\s*<\/div>\s*<\/div>\s*(?:<!--[\s\S]*?-->\s*)*<div class="naviTable">/i,
  },
  //   경기도사회적경제원: 목록 제목은 fn_edit('detail','64자리 값','N'), 상세는 board.do?idx=값&act=detail
  'lg-pub-gsic': {
    id: /fn_edit\('detail',\s*'([0-9a-f]{64})'/, link: (id, o) => `${o}/home/kor/M209147177/board.do?idx=${id}&act=detail`,
    body: /<div class="editor_view">([\s\S]*?)<\/div>\s*<\/div>\s*<div class="post_nav">/i,
  },
  //   경기도일자리재단·김포문화재단: /main/pst/ 게시판 (view.do?pst_id=게시판&pst_sn=글번호, 뒤의 search 값은 없어도 열린다). 일자리재단 목록은 카드형이고 제목 앞에 'N' 표시가 붙는다
  'lg-pub-gjf': {
    id: /pst_sn=(\d+)/, link: (id, o) => `${o}/main/pst/view.do?pst_id=news_data&pst_sn=${id}`,
    body: /<div class="editor_cont">([\s\S]*?)<\/div>\s*<\/div>\s*<div class="center cm_btn_area/i,
    title: /<div class="item_title">(?:\s*<i[^>]*>[^<]*<\/i>)?(?:\s*<!--[\s\S]*?-->)?([\s\S]*?)<\/div>/i,
  },
  'lg-pub-gcf': {
    id: /pst_sn=(\d+)/, link: (id, o) => `${o}/main/pst/view.do?pst_id=news&pst_sn=${id}`,
    body: /<div class="view_cont editor_content">([\s\S]*?)<\/div>\s*<\/td>\s*<\/tr>\s*<\/tbody>\s*<\/table>\s*<div class="bdt">/i,
  },
  //   경기도미래세대재단: 목록에 '구분'(보도자료 등) 열이 있다. 본문은 prose 칸
  'lg-pub-gfgf': {
    id: /view\.do\?article_seq=(\d+)/, link: (id, o) => `${o}/web/lay1/bbs/S1T40C45/A/30/view.do?article_seq=${id}`,
    body: /<div class="prose max-w-none">([\s\S]*?)<\/div>\s*<\/td>/i,
  },
  'lg-pub-gcon': {
    id: /view\.do\?nttId=(\d+)/, link: (id, o) => `${o}/gcon/bbs/B0000006/view.do?nttId=${id}&menuNo=200066`,
    body: /<div class="dbdata">([\s\S]*?)<\/div>\s*(?:<\/div>\s*)?<div class="btn-set">/i,
  },
  'lg-pub-syf': {
    id: /bbsIdx=(\d+)/, link: (id, o) => `${o}/web/board.do?menuIdx=300&bbsIdx=${id}`,
    body: /<div class="contents pre"[^>]*>([\s\S]*?)<\/div>\s*<\/td>/i,
  },
  //   강남문화재단: gangnam.go.kr 안의 게시판 (글번호가 주소 경로에 들어간다)
  'lg-pub-gfac': {
    id: /gfac_media\/(\d+)\/view\.do/, link: (id, o) => `${o}/office/gfac/board/gfac_media/${id}/view.do?mid=gfac_data01`,
    body: /<div class="post-content">([\s\S]*?)<\/div>\s*<!-- 첨부파일 -->/i,
  },
  //   서울연구원: 목록은 goView('글번호')(폼이지만 method=get), 상세 bbs/view.do?key=…&pstSn=글번호. 본문 앞의 첨부 목록(down-btn)은 건너뛴다. 본문이 짧은 요약뿐인 글이 많다
  // PHP·워드프레스·기타 틀 (사이트마다 본문 칸이 달라 한 곳씩 규칙을 둔다)
  //   경기복지재단(워드프레스): 글은 /archives/글번호, 본문은 board-detail-content
  'lg-pub-ggwf': {
    id: /\/archives\/(\d+)/, link: (id, o) => `${o}/archives/${id}`,
    body: /<div class="board-detail-content">([\s\S]*?)<\/div>\s*<div class="board-detail-prevnext">/i,
  },
  //   안산시상권활성화재단(kboard 플러그인): 글은 ?uid=글번호&mod=document, 목록 제목 앞의 빈 분류 '[]' 는 뺀다
  'lg-pub-amrf': {
    id: /uid=(\d+)&mod=document/, link: (id, o) => `${o}/%ec%9e%ac%eb%8b%a8%ec%86%8c%ec%8b%9d/%eb%b3%b4%eb%8f%84%ec%9e%90%eb%a3%8c/?uid=${id}&mod=document`,
    body: /<div class="kboard-content"[^>]*>([\s\S]*?)<\/div>\s*<\/div>\s*<div class="kboard-attach">/i,
    title: /<div class="cm-board-cut-strings">\s*(?:<span class="cat">[^<]*<\/span>)?([\s\S]*?)<span class="kboard-comments-count"/i,
  },
  //   관악문화재단: 글 주소가 번호 대신 제목 slug 이다 (한글 주소는 요청할 때 자동으로 인코딩된다). 본문 앞에 빈 div 가 수십 겹 있다
  'lg-pub-gfac-gwanak': {
    id: /\/archive\/post\/([^?"\s]+)\?cp=/, link: (id, o) => `${o}/site/main/archive/post/${id}`,
    body: /<div class="panel-body">(?:\s*<div>)+([\s\S]*?)<\/div>\s*<div>\s*<a href="[^"]*">목록보기<\/a>/i,
  },
  //   광진문화재단: 목록은 카드(li), 글은 press_view.php?idx=글번호, 본문은 bv-contents (한글 편집기 안내 칸이 섞여 있다)
  'lg-pub-naruart': {
    id: /press_view\.php\?idx=(\d+)/, link: (id, o) => `${o}/community/press_view.php?idx=${id}`,
    body: /<div class="bv-contents">([\s\S]*?)<\/div>\s*<div class="board-btn">/i,
  },
  // 서울·성남 공사·재단 (큰 기관)
  //   서울에너지공사: '보도·해명' 게시판 (/info02/글번호), 본문은 txtWrap
  'lg-pub-i-se': {
    id: /\/info02\/(\d+)"/, link: (id, o) => `${o}/info02/${id}`,
    body: /<div class="txtWrap">([\s\S]*?)<\/div>\s*<\/td>/i,
  },
  //   서울시설공단: 보도자료 bbsMsgDetail.do?msg_seq=글번호&bcd=report, 본문은 view_contents 칸
  'lg-pub-sisul': {
    id: /bbsMsgDetail\.do\?msg_seq=(\d+)&bcd=report/, link: (id, o) => `${o}/open_content/main/bbs/bbsMsgDetail.do?msg_seq=${id}&bcd=report`,
    body: /<td colspan="4" class="view_contents">([\s\S]*?)<\/td>/i,
  },
  //   성남도시개발공사: 사진형 게시판 (카드 제목 TransPage('boardPhotoview.asp','VIEW','글번호')). 본문은 첨부 줄 뒤(주석 처리된 사진 행 다음)의 칸
  'lg-pub-isdc': {
    id: /TransPage\('boardPhotoview\.asp','VIEW','(\d+)'\)/, link: (id, o) => `${o}/board/photo/boardPhotoView.asp?HiddenState=VIEW&HiddenCode=${id}&HiddenBbsNo=3`,
    body: /<table class="boardView01"[\s\S]*?-->\s*<tr>\s*<td colspan="4">([\s\S]*?)<\/td>/i,
  },
  //   서울관광재단: 글 주소가 /press/제목slug/글번호 이고, 글번호만으로는 열리지 않는다 (한글 주소는 요청할 때 자동 인코딩)
  'lg-pub-sto': {
    id: /href="\/press\/([^"]+\/\d+)"/, link: (id, o) => `${o}/press/${id}`,
    body: /<div class="se-contents"[^>]*>([\s\S]*?)<\/div>\s*<div class="blt-file">/i,
  },
  //   서울시복지재단: 목록 제목은 fn_goView('글번호'), 상세는 같은 주소에 ?schM=view&id=글번호
  'lg-pub-welfare-seoul': {
    id: /fn_goView\('(\d+)'\)/, link: (id, o) => `${o}/web/contents/archive1-6.do?schM=view&id=${id}`,
    body: /<div class="txt text">([\s\S]*?)<\/div>\s*<!-- 버튼 -->/i,
  },
  // 나머지 A등급 (경기·서울 시설공단·문화재단·진흥원 등). 모두 GET 으로 글이 열린다
  //   종로구시설관리공단·화성시문화관광재단: fmcs 계열 (글 주소가 ?action=read&action-value=32자리), 경로만 다르다
  'lg-pub-jongno-fmc': fmcsAt('/www/139'),
  'lg-pub-hcf': fmcsAt('/hcf/62'),
  //   의왕도시공사: base/board/read?boardManagementNo=8&boardNo=글번호, 본문은 editor_view__cont
  'lg-pub-uuc': {
    id: /board\/read\?boardManagementNo=8&boardNo=(\d+)/, link: (id, o) => `${o}/base/board/read?boardManagementNo=8&boardNo=${id}&menuLevel=3&menuNo=140`,
    body: /<div class="editor_view__cont">([\s\S]*?)<\/div>\s*<\/div>\s*<!-- \/\/ board_view_con -->/i,
    title: /<h3 class="tit">(?:\s*<!--[\s\S]*?-->)?(?:\s*<span class="hidden_word">[^<]*<\/span>)?(?:\s*<em[^>]*>[^<]*<\/em>)?([\s\S]*?)<\/h3>/i,
  },
  'lg-pub-nsart': {
    id: /bpoId=(\d+)/, link: (id, o) => `${o}/board/news.do?act=read&bpoId=${id}&bcaId=0&pageIndex=1`,
    body: /<div class="viewContent">([\s\S]*?)<\/div>\s*<div class="viewCtrl">/i,
  },
  //   한국도자재단: 글 번호가 base64 값 (b_idx=…&cate=mbb_news_expo)
  'lg-pub-kocef': {
    id: /b_idx=([A-Za-z0-9=]+)&cate=mbb_news_expo/, link: (id, o) => `${o}/html/photo_view.html?b_idx=${id}&cate=mbb_news_expo`,
    body: /<td colspan="2" class="bo_v_con">([\s\S]*?)<\/td>\s*<\/tr>\s*<tr class="prev_next">/i,
    title: /<img[^>]+alt="([^"]+)"/i,
  },
  'lg-pub-sida': {
    id: /pressView\.html\?uid=(\d+)/, link: (id, o) => `${o}/notification/pressView.html?uid=${id}`,
    body: /<div class="view_cont mt30">([\s\S]*?)<\/div>\s*<!--이전글 다음글-->/i,
  },
  //   성남산업진흥원·안산문화재단: 목록 제목은 fn_goView('글번호'), 상세는 같은 주소에 ?schM=view&id=글번호
  'lg-pub-snip': {
    id: /fn_goView\('(\d+)'\)/, link: (id, o) => `${o}/SNIP/contents/Participation11.do?schM=view&id=${id}`,
    body: /<div class="view-content">([\s\S]*?)<\/div>\s*<!--\/\/ view-content-->/i,
  },
  'lg-pub-ansanart': {
    id: /fn_goView\('(\d+)'\)/, link: (id, o) => `${o}/web/contents/ansanart0506.do?schM=view&id=${id}`,
    body: /<div class="editor_box">([\s\S]*?)<\/div>\s*<div class="detail_file">/i,
  },
  'lg-pub-nowonarts': {
    id: /press-release\/posts\/(\d+)"/, link: (id, o) => `${o}/channels/press-release/posts/${id}`,
    body: /<div class="cell_box cont_width_875">([\s\S]*?)<\/div>\s*<\/div>\s*<\/div>\s*<div class="pagination_view">/i,
  },
  //   하남문화재단: 목록 셀렉트 게시판(selectBbsNttList.do?bbsNo=15), 글은 selectBbsNttView.do?…&nttNo=글번호, 본문은 '내용' 행
  'lg-pub-hnart': {
    id: /selectBbsNttView\.do\?[^"]*nttNo=(\d+)/, link: (id, o) => `${o}/artcenter/selectBbsNttView.do?bbsNo=15&key=225&nttNo=${id}`,
    body: /<th scope="row">내용<\/th>\s*<td>([\s\S]*?)<\/td>\s*<\/tr>/i,
  },
  // ── 인천·광역시·도 (2026-12 확대) ─────────────────────────────────────────────
  //   인천 .jsp 공공기관 홈페이지 틀: 글 주소 /…/bbs/bbsMsgDetail.do?msg_seq=글번호&bcd=게시판, 본문은 detail_con 안의 con 칸
  'lg-pub-ictr': bbsMsgView('/main/bbs/bbsMsgDetail.do', 'report'),
  'lg-pub-insiseol': bbsMsgView('/publicity/bbs/bbsMsgDetail.do', 'pub_report'),
  'lg-pub-ysfsmc': bbsMsgView('/bbs/bbsMsgDetail.do', 'report'),
  'lg-pub-ghwelf': bbsMsgView('/bbs/bbsMsgDetail.do', 'news'),
  //   그누보드 게시판(?bo_table=…&wr_id=글번호): 사천문화재단·충남콘텐츠진흥원
  'lg-pub-sccf': gnuboard('news', /<div class="view_body">([\s\S]*?)<\/div>\s*<div class="btn_area btm_area tCenter">/i),
  'lg-pub-ccon': gnuboard('news', /<div id="bo_v_con">([\s\S]*?)<\/div>\s*<\/section>\s*<ul class="bo_v_nb">/i),
  // ── 인천·광역시·도 A등급 (자동 생성 규칙: 목록 두 줄의 글 주소 차이로 id, 본문 칸은 본문을 담은 가장 안쪽 칸) ─────────────────
  'lg-pub-r71': { // 광주 서구시설관리공단
    id: /\&list_no=([A-Za-z0-9_%]+)/,
    link: (id) => `https://seogufmc.or.kr/board.es?mid=a10201050000&bid=0013&act=view&list_no=${id}&tag=&nPage=1`,
    body: /<article[^>]*class="board_view"[^>]*>([\s\S]*?)<\/article>\s*(?:<!--[\s\S]*?-->\s*)*<p[^>]*class="board_btns"/i,
  },
  'lg-pub-r390': { // 사천시시설관리공단
    id: /\/cablecar_news\/([A-Za-z0-9_%]+)/,
    link: (id) => `http://scfmc.or.kr/community/cablecar_news/${id}`,
    body: /<div[^>]*class="contents"[^>]*>([\s\S]*?)<\/div>\s*(?:<!--[\s\S]*?-->\s*)*<div[^>]*class="u_cbox"/i,
  },
  'lg-pub-r407': { // 창녕군시설관리공단
    id: /\&no=([A-Za-z0-9_%]+)/,
    link: (id) => `https://cfmc.kr/sub.html?code=04_02&Radd=04_02&mode=view&no=${id}&page=1&search=&keyword=`,
    body: /<td[^>]*class="bbs_content"[^>]*>([\s\S]*?)<\/td>\s*(?:<!--[\s\S]*?-->\s*)*<\/tr>\s*(?:<!--[\s\S]*?-->\s*)*<tr\b/i,
  },
  'lg-pub-r439': { // 한국기후변화연구원
    id: /\?board_key=([A-Za-z0-9_%]+)/,
    link: (id) => `http://www.kric.re.kr/front/notify/news/boardView.do?board_key=${id}`,
    body: /<div[^>]*class="context"[^>]*>([\s\S]*?)<\/div>\s*(?:<!--[\s\S]*?-->\s*)*<\/div>\s*(?:<!--[\s\S]*?-->\s*)*<div[^>]*class="btn_wrap\ text_right"/i,
  },
  'lg-pub-r495': { // 태백시문화재단
    id: /\&idx=([A-Za-z0-9_%]+)/,
    link: (id) => `http://tbcf.or.kr/sub/sub04_02.php?boardid=news&mode=view&idx=${id}&sk=&sw=&offset=&category=`,
    body: /<div[^>]*class="body"[^>]*>([\s\S]*?)<\/div>\s*(?:<!--[\s\S]*?-->\s*)*<\/div>\s*(?:<!--[\s\S]*?-->\s*)*<div[^>]*class="buttons"/i,
  },
  'lg-pub-r502': { // 홍천문화재단
    id: /\?board_key=([A-Za-z0-9_%]+)/,
    link: (id) => `https://www.hccf.or.kr/Home/H40000/H40200/boardView?board_key=${id}&page=1`,
    body: /<div[^>]*class="context"[^>]*>([\s\S]*?)<\/div>\s*(?:<!--[\s\S]*?-->\s*)*<\/div>\s*(?:<!--[\s\S]*?-->\s*)*<div[^>]*class="btn_wrap\ textAlign_right"/i,
  },
  'lg-pub-r675': { // 경남문화예술진흥원
    id: /\&wr_id=([A-Za-z0-9_%]+)/,
    link: (id) => `https://www.gcaf.or.kr/bbs/board.php?bo_table=sub3_2&wr_id=${id}`,
    body: /<section[^>]*id="bo_v_atc"[^>]*>([\s\S]*?)<\/section>\s*(?:<!--[\s\S]*?-->\s*)*<div[^>]*id="bo_v_share"/i,
  },
  'lg-pub-r676': { // 경상남도관광재단
    id: /\&bbsData=([A-Za-z0-9_%]+)/,
    link: (id) => `http://www.gnto.or.kr/sub04/sub05_01.php?code=040501&page=1&bbsData=${id}||&search=&searchstring=&gubunx=&mode=view&m2=`,
    body: /<div[^>]*class="editor_view"[^>]*>([\s\S]*?)<\/div>\s*(?:<!--[\s\S]*?-->\s*)*<\/div>\s*(?:<!--[\s\S]*?-->\s*)*<div[^>]*class="board_view_file"/i,
  },
  'lg-pub-r728': { // 창원시정연구원
    id: /\&bbsData=([A-Za-z0-9_%]+)/,
    link: (id) => `http://www.chari.re.kr/news/press.php?code=press&category=&search=all&searchstring=&page=1&mode=view&bbsData=${id}`,
    body: /<div[^>]*class="board\-view\-content"[^>]*>([\s\S]*?)<\/div>\s*(?:<!--[\s\S]*?-->\s*)*<nav[^>]*class="board\-view\-nav"/i,
  },
  'lg-pub-r792': { // 영양군영양축제관광재단
    id: /\&wr_id=([A-Za-z0-9_%]+)/,
    link: (id) => `https://cnrh2520.mycafe24.com/albino/bbs/board.php?bo_table=bodo&wr_id=${id}`,
    body: /<section[^>]*id="bo_v_atc"[^>]*>([\s\S]*?)<\/section>\s*(?:<!--[\s\S]*?-->\s*)*<section[^>]*id="bo_v_link"/i,
  },
  'lg-pub-r819': { // 광주광역시기후에너지진흥원
    id: /\&list_no=([A-Za-z0-9_%]+)/,
    link: (id) => `http://gcea.or.kr/gallery.es?mid=a10301000000&bid=0010&tag=&b_list=10&act=view&list_no=${id}&nPage=1&keyField=&keyWord=&orderby=`,
    body: /<div[^>]*class="contents"[^>]*>([\s\S]*?)<\/div>\s*(?:<!--[\s\S]*?-->\s*)*<\/article>\s*(?:<!--[\s\S]*?-->\s*)*<p[^>]*class="board_btns"/i,
  },
  'lg-pub-r820': { // 광주디자인진흥원
    id: /\&list_no=([A-Za-z0-9_%]+)/,
    link: (id) => `http://www.gdc.or.kr/board.do?S=S01&M=0301010000&b_code=0026&mod=view&list_no=${id}&nPage=1`,
    body: /<div[^>]*class="hwp_editor_board_content"[^>]*>([\s\S]*?)<\/div>\s*(?:<!--[\s\S]*?-->\s*)*<\/div>\s*(?:<!--[\s\S]*?-->\s*)*<div[^>]*class="bo_v_file"/i,
  },
  'lg-pub-r893': { // 부산연구원
    id: /\/3\/([A-Za-z0-9_%]+)/,
    link: (id) => `http://www.bdi.re.kr/www/boardview/3/${id}`,
    body: /<div[^>]*class="board\-view\-cont"[^>]*>([\s\S]*?)<\/div>\s*(?:<!--[\s\S]*?-->\s*)*<\/div>\s*(?:<!--[\s\S]*?-->\s*)*<div[^>]*class="pager\ d\-flex\ justify\-content\-between"/i,
  },
  'lg-pub-r897': { // 부산정보산업진흥원
    id: /\?seq=([A-Za-z0-9_%]+)/,
    link: (id) => `http://www.busanit.or.kr/media/press/view?seq=${id}`,
    body: /<div[^>]*class="view_body"[^>]*>([\s\S]*?)<\/div>\s*(?:<!--[\s\S]*?-->\s*)*<div[^>]*class="view_foot"/i,
  },
  'lg-pub-r1085': { // 남도장터
    id: /\/\?uid=([A-Za-z0-9_%]+)/,
    link: (id) => `https://namdomarket.or.kr/board/news/?uid=${id}&mod=document`,
    body: /<div[^>]*class="content\-view"[^>]*>([\s\S]*?)<\/div>\s*(?:<!--[\s\S]*?-->\s*)*<\/div>\s*(?:<!--[\s\S]*?-->\s*)*<div[^>]*class="kboard\-document\-action"/i,
  },
  'lg-pub-r1170': { // 전주시복지재단 전주사람
    id: /\&code=([A-Za-z0-9_%]+)/,
    link: (id) => `http://www.jjwf.or.kr/sub04/press.html?pmode=view&code=${id}&`,
    body: /<div[^>]*class="contents"[^>]*>([\s\S]*?)<\/div>\s*(?:<!--[\s\S]*?-->\s*)*<div[^>]*class="data_wrap\ prev"/i,
  },
  'lg-pub-r1193': { // 계룡시문화관광재단
    id: /\/id\/([A-Za-z0-9_%]+)/,
    link: (id) => `https://www.gcfct.org/press_release/view/id/${id}`,
    body: /<div[^>]*class="board\-view\-content"[^>]*>([\s\S]*?)<\/div>\s*(?:<!--[\s\S]*?-->\s*)*<table[^>]*class="bbs\ view"/i,
  },
  'lg-pub-r1220': { // 서천문화관광재단
    id: /\/view\/([A-Za-z0-9_%]+)/,
    link: (id) => `https://www.seocheonctf.or.kr/board/pRelease/view/${id}.do?searchword=&searchkey=&page=1`,
    body: /<div[^>]*class="boardViewContent"[^>]*>([\s\S]*?)<\/div>\s*(?:<!--[\s\S]*?-->\s*)*<\/td>\s*(?:<!--[\s\S]*?-->\s*)*<\/tr>/i,
  },
  'lg-pub-r1221': { // 아산시먹거리재단
    id: /\&pds_no=([A-Za-z0-9_%]+)/,
    link: (id) => `http://www.asanfood.or.kr/develop/m_board/?tb_nm=foundation&m_mode=view&pds_no=${id}&PageNo=1`,
    body: /<div[^>]*class="userContent"[^>]*>([\s\S]*?)<\/div>\s*(?:<!--[\s\S]*?-->\s*)*<div[^>]*class="sub_board_view_info"/i,
  },
  'lg-pub-r1283': { // 청주시문화산업진흥재단
    id: /\&no=([A-Za-z0-9_%]+)/,
    link: (id) => `http://cjculture.org/sub.php?code=38&mode=view&no=${id}&category=&page=1&search=&keyword=`,
    body: /<div[^>]*id="board_read"[^>]*>([\s\S]*?)<\/div>\s*(?:<!--[\s\S]*?-->\s*)*<div[^>]*id="board_bottom"/i,
  },
  'lg-pub-r1162': { // 에코융합섬유연구원
    id: /\&wr_id=([A-Za-z0-9_%]+)/,
    link: (id) => `https://www.kictex.re.kr/bbs/board.php?bo_table=newsroom&wr_id=${id}&sst=wr_datetime&sod=desc`,
    body: /<div[^>]*id="bo_v_con"[^>]*>([\s\S]*?)<\/div>\s*(?:<!--[\s\S]*?-->\s*)*<ul[^>]*class="btn_write"/i,
  },
  'lg-pub-r93': { // 세종특별자치시시설관리공단
    id: /\?nttId=([A-Za-z0-9_%]+)/,
    link: (id) => `http://www.sjfmc.or.kr/kor/sub02_05/cop/bbs/BBSMSTR_000000000016/selectBoardArticle.do?nttId=${id}&kind=&mno=sitemap_02&pageIndex=1&searchCnd=&searchWrd=`,
    body: /<td[^>]*class="tbl_cnts\ cell_left"[^>]*>([\s\S]*?)<\/td>\s*(?:<!--[\s\S]*?-->\s*)*<\/tr>\s*(?:<!--[\s\S]*?-->\s*)*<tr[^>]*class="board_images"/i,
  },
  'lg-pub-r417': { // 제주관광공사
    id: /\&bno=([A-Za-z0-9_%]+)/,
    link: (id) => `http://www.ijto.or.kr/korean/Bd/view.php?btable=report_info&bno=${id}&p=1&lcate=`,
    body: /<div[^>]*class="boardCon"[^>]*>([\s\S]*?)<\/div>\s*(?:<!--[\s\S]*?-->\s*)*<\/div>\s*(?:<!--[\s\S]*?-->\s*)*<dl[^>]*class="prev\-next"/i,
    title: /<dt>([\s\S]*?)<\/dt>/i,
  },
  'lg-pub-r420': { // 제주에너지공사
    id: /\-press\/([A-Za-z0-9_%]+)/,
    link: (id) => `http://www.jejuenergy.or.kr/notify-press/${id}?page=1&q=&field=all`,
    body: /<div[^>]*class="je\-board\-body"[^>]*>([\s\S]*?)<\/div>\s*(?:<!--[\s\S]*?-->\s*)*<\/article>\s*(?:<!--[\s\S]*?-->\s*)*<nav[^>]*class="je\-board\-adjacent"/i,
    title: /<h2>([\s\S]*?)<\/h2>/i,
  },
  'lg-pub-r1039': { // 나주시천연염색문화재단
    id: /\?idx=([A-Za-z0-9_%]+)/,
    link: (id) => `http://www.naturaldyeing.or.kr/www/join/press_release?idx=${id}&mode=view`,
    body: /<div[^>]*class="board_cont"[^>]*>([\s\S]*?)<\/div>\s*(?:<!--[\s\S]*?-->\s*)*<\/div>\s*(?:<!--[\s\S]*?-->\s*)*<div[^>]*class="board_button_list"/i,
  },
  'lg-pub-r318': { // 여수시도시관리공단
    id: /\?idx=([A-Za-z0-9_%]+)/,
    link: (id) => `http://www.yumcorp.or.kr/www/notify/news_release?idx=${id}&mode=view`,
    body: /<div[^>]*class="viewbox"[^>]*>([\s\S]*?)<\/div>\s*(?:<!--[\s\S]*?-->\s*)*<div[^>]*class="file_viewbox"/i,
  },
  'lg-pub-r864': { // 대전광역시사회서비스원
    id: /\&list_no=([A-Za-z0-9_%]+)/,
    link: (id) => `https://daejeon.pass.or.kr/board.es?mid=a10206000000&bid=0006&act=view&list_no=${id}&tag=&nPage=1`,
    body: /<div[^>]*class="tstyle_view"[^>]*>([\s\S]*?)<\/div>\s*(?:<!--[\s\S]*?-->\s*)*<p[^>]*class="BtnArea"/i,
  },
  //   진주시시설관리공단·남해군관광문화재단: .web 틀 (?gcode=…&idx=글번호&amode=view), 본문은 substance 칸
  'lg-pub-r701': { // 남해군관광문화재단
    id: /&idx=(\d+)&amode=view/, link: (id) => `https://www.namhaetour.org/01254/01257.web?gcode=1003&idx=${id}&amode=view&`,
    body: /<div class="substance">([\s\S]*?)<\/div>\s*(?:<!--[\s\S]*?-->\s*)*<\/div>\s*(?:<!--[\s\S]*?-->\s*)*<div class="infomenu1">/i,
  },
  'lg-pub-r1239': { // 청양군지역활성화재단
    id: /\?mode=V&no=([0-9a-f]{32})/, title: /<strong class='title'>([\s\S]*?)<\/strong>/i,
    link: (id) => `http://www.ccf.or.kr/ccf/html/sub04/0403.html?mode=V&no=${id}&GotoPage=1`,
    body: /<div class="ui bbs--view--content">([\s\S]*?)<\/div>\s*<\/div>\s*<\/div>\s*<\/div>\s*<div class="box-footer"/i,
  },
  'lg-pub-r1071': { // 영암문화관광재단
    id: /[?&]ntId=(\d+)/, title: /<h2>([\s\S]*?)<\/h2>/i,
    link: (id) => `http://yacf.or.kr/notice/P.cs?m=304&act=view&ntId=${id}`,
    body: /<td class="notice_content"[^>]*>([\s\S]*?)<\/td>/i,
    image: /<\/table>\s*<img src="(\/imgview\.cs\?file=\/notice\/[^"]+)"/i,
  },
  'lg-pub-r1022': { // 인천연구원
    id: /press\/read\?contCd=(\d+)/,
    link: (id) => `http://www.ii.re.kr/base/linked/press/read?contCd=${id}&menuLevel=2&menuNo=89`,
    body: /<div class="board-view-basic-contents">([\s\S]*?)<\/div>\s*<!-- \/\/ board_view_con/i,
  },
  'lg-pub-r387': { // 통영관광개발공사
    id: /mode=view&seq=(\d+)/,
    link: (id) => `http://corp.ttdc.kr/board/board.aspx?tbl=news&mode=view&seq=${id}&startIndex=0`,
    body: /<span id="MainContent_ctl00_lblContent"[^>]*>([\s\S]*?)<\/span>\s*<\/td>\s*<\/tr>\s*<tr>\s*<td colspan="2" class="boardViewline">/i,
  },
  'lg-pub-r472': { // 원주문화재단
    id: /[?&]no=(\d+)&mode=detail/,
    link: (id) => `http://www.wcf.or.kr/community/news.php?tsort=4&msort=25&ssort=&no=${id}&mode=detail&page=1`,
    body: /<div class="bbs_vcont">([\s\S]*?)<\/div>\s*<div class="bbs_vlink">/i,
  },
  'lg-pub-r1041': { // 담양군문화재단
    id: /\/wr_no\/(\d+)/,
    link: (id) => `https://www.damyangcf.or.kr/user/board/view/board_cd/5010/wr_no/${id}/board_cd/5010`,
    body: /<div class="view_contents">([\s\S]*?)<\/div>(?:\s|<!--[\s\S]*?-->|<script[\s\S]*?<\/script>)*<\/div>(?:\s|<!--[\s\S]*?-->|<script[\s\S]*?<\/script>)*<\/div>(?:\s|<!--[\s\S]*?-->|<script[\s\S]*?<\/script>)*<\/div>(?:\s|<!--[\s\S]*?-->|<script[\s\S]*?<\/script>)*<div id="footer">/i,
  },
  'lg-pub-r1172': { // 전주농생명소재연구원
    id: /bo_table=news&wr_id=(\d+)/,
    link: (id) => `http://www.jami.re.kr/board/bbs/board.php?bo_table=news&wr_id=${id}`,
    body: /<span id="writeContents">([\s\S]*?)<\/span>\s*<\/td>\s*<\/tr>\s*<tr><td colspan='6' class='border_none'>/i,
  },
  'lg-pub-r886': { // 부산문화재단 (공공누리 1유형 표시 있음)
    id: /\bshow\((\d+)\)/, title: /<div class="wcon_use">([\s\S]*?)<\/div>/i,
    link: (id) => `http://www.bscf.or.kr/view.do?no=1017&pgMode=show&pstSn=${id}&siteId=SITE003&bbsId=BRD0002&pageIndex=1`,
    body: /<div class="bv-cont">([\s\S]*?)<\/div>\s*(?:<!--[\s\S]*?-->\s*)*<\/div>\s*(?:<!--[\s\S]*?-->\s*)*<ul class="bv-file">/i,
  },
  'lg-pub-r901': { // 부산진문화재단
    id: /ViewFunc\((\d+)\)/, title: /<strong class="tit">([\s\S]*?)<\/strong>/i,
    link: (id) => `http://www.bsjincf.or.kr/02_new/new09_view.asp?idx=${id}`,
    body: /<div class="view_detail">([\s\S]*?)<\/div>\s*(?:<!--[\s\S]*?-->\s*)*<\/div>\s*(?:<!--[\s\S]*?-->\s*)*<\/div>\s*(?:<!--[\s\S]*?-->\s*)*<\/div>\s*(?:<!--[\s\S]*?-->\s*)*<div class="button_box">/i,
  },
  'lg-pub-r1242': { // 충남평생교육진흥원
    id: /fn_search_detail\('([A-Za-z0-9]+)'\)/, button: true, title: /<strong class="bbs__title">([\s\S]*?)<\/strong>/i,
    link: (id) => `https://www.clehrd.or.kr/bbs/BBSMSTR_000000000042/view.do?nttId=${id}`,
    body: /<div class="board-view__contents-inner">([\s\S]*?)<\/div>\s*<\/div>\s*<div class="board-view__file">/i,
  },
  'lg-pub-r1113': { // 해남문화관광재단
    id: /[?&]list_no=(\d+)/, title: /^\s*([^<]+)/,
    link: (id) => `https://www.haenamct.or.kr/gallery.es?mid=a10405000000&bid=0001&tag=&b_list=9&act=view&list_no=${id}`,
    body: /<div class="contents">([\s\S]*?)<\/div>\s*(?:<!--[\s\S]*?-->\s*)*<\/article>/i,
  },
  'lg-pub-r1248': { // 충남연구원
    id: /view\.do\?boNo=(\d+)&no=34/,
    link: (id) => `https://www.cni.re.kr/main/board/view.do?boNo=${id}&no=34&baNo=5`,
    body: /<td colspan="4" id="readContent">([\s\S]*?)<\/td>\s*<\/tr>\s*<\/tbody>/i,
  },
  'lg-pub-r62': { // 서해구시설공단 (인천)
    id: /[?&]num=(\d+)/,
    link: (id) => `https://www.issi.or.kr/sub/common_board.asp?ptype=view&num=${id}&page=1&mNo=MA050010000&bhead=&sfield=&sword=&spart=&sdate=&path_url=/sub/common_board.asp`,
    body: /<td colspan="4" class="tbl_cnts">([\s\S]*?)<\/td>\s*<\/tr>/i,
  },
  'lg-pub-r617': { // 오산문화재단 (목록은 POST 폼이지만 상세는 GET 으로 열림)
    id: /goTo\.view\('list','(\d+)'/,
    link: (id) => `https://osan.go.kr/arts/bbs/view.do?ptIdx=251&mId=0601040000&bIdx=${id}`,
    body: /<div class="view_cont\s*">([\s\S]*?)<\/div>\s*<dl class="view_file/i,
  },
  'lg-pub-r767': { // 경주문화재단 (폼 GET)
    id: /fnBoraBbsPageMove\('view',\s*'#bbsForm',\s*'(\d+)'\)/,
    link: (id) => `https://www.garts.kr/index.do?bbsMode=view&bbsId=BBSMSTR_000000000082&menuId=00000256&nttId=${id}&pageIndex=1`,
    body: /<div class="dtl_txt">([\s\S]*?)<\/div>\s*<\/div>\s*<\/div>\s*<\/div>\s*<!--\}bbs_view-->/i,
  },
  'lg-pub-r81': { // 울산시설공단 (목록 링크는 폼 제출 스크립트, 상세는 GET 으로 열림)
    id: /getElementById\('subForm(\d+)'\)/,
    link: (id) => `http://www.uic.or.kr/uimc/notify/noti07/selectBoardAllArticle.do?bbsId=BBSMSTR_000000000014&nttId=${id}`,
    body: /<div class="bbs_cont">([\s\S]*?)<\/div>\s*<div class="btn_box">/i,
  },
  'lg-pub-r1171': { // 전주시정연구원 (폼 제출 버튼 목록, 상세는 GET 으로 열림, 제목 앞 (날짜) 제거)
    form: true, id: /name="nttId"[^>]*value="(\d+)"/, title: /type="submit"\s+value="(?:\(\d{8}\))?([^"]+)"/i,
    link: (id) => `https://jjri.re.kr/cop/bbs/selectArticleDetail.do?nttId=${id}&bbsId=BBSMSTR_000000000031`,
    body: /<td colspan="5" class="cnt">([\s\S]*?)<\/td>\s*<\/tr>/i,
  },
  'lg-pub-r1018': { // 인천문화재단 (비밀번호 글('Y')은 제외, 상세는 GET 으로 열림)
    id: /goView\('(\d+)',\s*'N'\)/, title: /<p class="title">([\s\S]*?)<\/p>/i,
    link: (id) => `https://ifac.or.kr/bbs/view.do?bbsSn=${id}&key=m2503274391193`,
    body: /<div class="contentsArea">([\s\S]*?)<\/div>\s*<div class="btnBoardGroup mt20">/i,
  },
  'lg-pub-si': {
    id: /goView\('(\d+)'\)/, link: (id, o) => `${o}/bbs/view.do?key=2024100192&pstSn=${id}`,
    body: /<div class="bbs-cont">\s*(?:<!--[\s\S]*?-->\s*)?(?:<ul class="down-btn">[\s\S]*?<\/ul>)?([\s\S]*?)<\/div>\s*<div class="bbs-foot">/i,
  },
}

// 서울특별시 (목록 표, 글 열기는 fnTbbsView(글번호) → ?bbsNo=158&nttNo=글번호). 본문은 한글(HWP) 문서 보기 틀이라 HTML에는 첫머리 요약(제목+핵심 줄)만 있다
export function parseSeoulList(page: string, key: string, label: string, listUrl: string): PressRow[] {
  const base = new URL(listUrl)
  const bbsNo = /const bbsNo = "(\d+)"/.exec(page)?.[1] ?? '158'
  const rows: PressRow[] = []
  for (const tr of page.matchAll(/<tr[^>]*>([\s\S]*?)<\/tr>/gi)) {
    const b = tr[1]
    const a = /fnTbbsView\('(\d+)'\)[^>]*>([\s\S]*?)<\/a>/i.exec(b)
    if (!a) continue
    const title = text(a[2])
    if (!title || /사후동정|동정\)/.test(title)) continue
    const dept = text(/<td class="sib-lst-type-basic-tablet-hidden">(?:(?!<\/td>)[\s\S])*?<\/td>\s*<td[^>]*>\s*\d{4}/i.exec(b)?.[0]?.replace(/\d{4}[\s\S]*$/, '') ?? '')
    const date = kstDate(/(\d{4}-\d{2}-\d{2})/.exec(text(b))?.[1] ?? '')
    rows.push({ source_key: key, source_name: label, guid: `${key}:${a[1]}`, title, link: `${base.origin}${base.pathname}?bbsNo=${bbsNo}&nttNo=${a[1]}`, summary: null, body_html: null, published_at: date })
    void dept
  }
  return rows
}

// 인천광역시 (목록이 <li> 카드형: 제목 strong.subject, 제공일자 dd)
export function parseIncheonList(page: string, key: string, label: string, listUrl: string): PressRow[] {
  const origin = new URL(listUrl).origin
  const rows: PressRow[] = []
  for (const li of page.matchAll(/<li>\s*<a[^>]+href="(\/IC010205\/view\?repSeq=([A-Z0-9_]+)[^"]*)"[^>]*>([\s\S]*?)<\/a>\s*<\/li>/gi)) {
    const id = li[2]
    const b = li[3]
    const title = text(/<strong class="subject">([\s\S]*?)<\/strong>/i.exec(b)?.[1] ?? '')
    if (!title) continue
    const summary = text(/<div class="txt">([\s\S]*?)<\/div>/i.exec(b)?.[1] ?? '').slice(0, 300) || null
    const date = kstDate(/제공일자<\/dt>\s*<dd>([^<]*)</i.exec(b)?.[1] ?? '')
    rows.push({ source_key: key, source_name: label, guid: `${key}:${id}`, title, link: `${origin}/IC010205/view?repSeq=${id}`, summary, body_html: null, published_at: date })
  }
  return rows
}

// 제주특별자치도 (목록이 <li class="board-news__article"> 카드형: 제목 strong, 날짜 "부서 | YYYY-MM-DD")
export function parseJejuList(page: string, key: string, label: string, listUrl: string): PressRow[] {
  const origin = new URL(listUrl).origin
  const rows: PressRow[] = []
  for (const li of page.matchAll(/<li[^>]*board-news__article[^>]*>([\s\S]*?)<\/li>/gi)) {
    const b = li[1]
    const id = /act=view(?:&amp;|&)seq=(\d+)/.exec(b)?.[1]
    const title = text(/<strong[^>]*>([\s\S]*?)<\/strong>/i.exec(b)?.[1] ?? '').replace(/^<브리핑[^>]*>\s*/, '')
    if (!id || !title) continue
    rows.push({ source_key: key, source_name: label, guid: `${key}:${id}`, title, link: `${origin}/news/bodo/list.htm?act=view&seq=${id}`, summary: null, body_html: null, published_at: kstDate(text(b)) })
  }
  return rows
}

// 경상북도 (상세가 폼 전송(POST)이라 열 수 없지만, 목록 카드에 본문 전체가 들어 있다)
export function parseGyeongbukList(page: string, key: string, label: string, listUrl: string): PressRow[] {
  const rows: PressRow[] = []
  for (const li of page.matchAll(/<li>\s*<a[^>]*boardList\.view\('(\d+)'\)[^>]*>([\s\S]*?)<\/a>\s*<\/li>/gi)) {
    const b = li[2]
    const title = text(/<p class="txt-xlarge">([\s\S]*?)<\/p>/i.exec(b)?.[1] ?? '')
    const body = text(/<div class="cont">([\s\S]*?)<\/div>/i.exec(b)?.[1] ?? '')
    if (!title) continue
    const sentences = body.split(/(?<=[다요])\.\s+/).map((s) => s.trim()).filter(Boolean)
    const paras: string[] = []
    for (let i = 0; i < sentences.length; i += 3) paras.push(sentences.slice(i, i + 3).join('. ').replace(/\.?$/, '.'))
    const img = /<img[^>]+src="([^"]+)"/i.exec(b)?.[1]
    const pic = img && !/ico|btn|blank|noimg/i.test(img) ? (() => { try { return new URL(decode(img), listUrl).toString() } catch { return '' } })() : ''
    const built = paras.length ? build(paras, pic ? [{ src: pic }] : [], label) : null
    rows.push({
      source_key: key, source_name: label, guid: `${key}:${li[1]}`, title, link: listUrl,
      summary: body.slice(0, 300) || null, body_html: built?.html ?? null,
      published_at: kstDate(text(/<div class="classify">([\s\S]*?)<\/div>/i.exec(b)?.[1] ?? '')),
    })
  }
  return rows
}

function boardTitle(anchor: string, inner: string, cfg?: BoardCfg): string {
  const own = cfg?.title?.exec(inner)?.[1]
  if (own) return text(own).replace(/\s*새 글$/, '').trim()
  // 카드 목록: 링크 안에 제목(.subject)과 요약이 함께 있으면 제목만
  const subj = /<(strong|span|p|em|b)[^>]*class="[^"]*\bsubject\b[^"]*"[^>]*>([\s\S]*?)<\/\1>/i.exec(inner)
  const t1 = subj ? null : /<strong[^>]*class="[^"]*\bt1\b[^"]*"[^>]*>([\s\S]*?)<\/strong>/i.exec(inner)
  let t = text(subj ? subj[2] : t1 ? t1[1] : inner).replace(/\s*새 글$/, '')
  const w = /wdigm_title\('([\s\S]*?)'\)\s*\)/.exec(inner)
  if (w) t = text(w[1])
  if (/(\.{2,3}|…)$/.test(t)) {
    const full = /\btitle="([^"]+)"/.exec(anchor)?.[1]
    if (full && !/번글$/.test(full)) t = decode(full).trim()
  }
  return t.replace(/\s*첨부파일$/, '').replace(/\s+N$/, '')
}

// 목록에서 제목이 들어 있는 요소: 기본은 <a href>, button 형 게시판(cfg.button)은 <button onclick=…>
function titleEls(html: string, cfg: BoardCfg): { full: string; inner: string; index: number }[] {
  // form: 글마다 <form> 안의 제출 버튼(input type=submit value=제목)으로 여는 목록. 글 번호는 폼 안의 hidden 값에서 읽는다
  const re = cfg.form ? /<form\b[^>]*>([\s\S]*?)<\/form>/gi : cfg.button ? /<button\b[^>]*>([\s\S]*?)<\/button>/gi : /<a[^>]+href=(?:"[^"]+"|'[^']+'|[^\s"'>]+)[^>]*>([\s\S]*?)<\/a>/gi
  return Array.from(html.matchAll(re), (m) => ({ full: m[0], inner: m[1], index: m.index ?? 0 }))
}

export function parseBoardList(page: string, key: string, label: string, listUrl: string): PressRow[] {
  const cfg = BOARDS[key]
  if (!cfg) return []
  const origin = new URL(listUrl).origin
  const rows: PressRow[] = []
  const seen = new Set<string>()
  for (const tr of page.matchAll(/<tr[^>]*>([\s\S]*?)<\/tr>/gi)) {
    const b = tr[1]
    let hit: { id: string; title: string } | null = null
    for (const m of titleEls(b, cfg)) {
      const id = cfg.id.exec(decode(m.full))?.[1]
      const t = boardTitle(m.full, m.inner, cfg)
      if (id && t && !/^\d+$/.test(t)) { hit = { id, title: t }; break }
    }
    // PC용·모바일용 행이 따로 있는 목록은 같은 글이 두 번 나오므로 먼저 나온 행만 쓴다
    if (!hit || seen.has(hit.id)) continue
    seen.add(hit.id)
    const date = kstDate(/(\d{4}\s*[-./]\s*\d{1,2}\s*[-./]\s*\d{1,2})/.exec(text(b))?.[1] ?? '')
    rows.push({ source_key: key, source_name: label, guid: `${key}:${hit.id}`, title: hit.title, link: cfg.link(hit.id, origin), summary: null, body_html: null, published_at: date })
  }
  if (rows.length) return rows
  // 표가 아니라 <li>·카드 목록인 사이트: 글 주소 규칙에 맞는 링크를 모두 찾고, 날짜는 그 링크 뒤쪽에서 읽는다
  const found = new Map<string, { title: string; date: string | null }>()
  const anchors = titleEls(page, cfg)
  anchors.forEach((m, i) => {
    const id = cfg.id.exec(decode(m.full))?.[1]
    const t = boardTitle(m.full, m.inner, cfg)
    if (!id || !t || /^\d+$/.test(t) || t.length < 4) return
    const end = m.index + m.full.length
    const next = anchors.slice(i + 1).find((x) => cfg.id.test(decode(x.full)) && text(x.inner).length >= 4)
    const tail = page.slice(end, Math.min(next?.index ?? end + 3000, end + 3000))
    // 날짜가 링크 안(카드의 작성일 칸)에 있는 사이트도 있어, 링크 안 → 링크 뒤 순서로 찾는다
    const date = kstDate(/(\d{4}\s*[-./]\s*\d{1,2}\s*[-./]\s*\d{1,2})/.exec(text(m.full) + ' ' + text(tail))?.[1] ?? '')
    const prev = found.get(id)
    if (!prev || t.length > prev.title.length) found.set(id, { title: t, date: date ?? prev?.date ?? null })
  })
  for (const [id, v] of found) {
    rows.push({ source_key: key, source_name: label, guid: `${key}:${id}`, title: v.title, link: cfg.link(id, origin), summary: null, body_html: null, published_at: v.date })
  }
  return rows
}

export function parseBoardDetail(page: string, key: string, origin: string, label: string) {
  const cfg = BOARDS[key]
  const bm = cfg ? cfg.body.exec(page) : null
  const inner = bm ? (bm[1] ?? bm[2]) : null
  if (!inner) return null
  // onError="this.src='…no_image.png'" 같은 속성 안의 src 를 사진 주소로 잘못 읽지 않게 이벤트 속성은 빼고 읽는다
  // 잘못된 </br> 는 <br> 로, '<하남 불교문화유산의 가치와 활용>' 처럼 한글로 시작하는 꺾쇠 글은 태그로 지워지지 않게 이스케이프한다
  const fixed = inner.replace(/<!--[\s\S]*?-->/g, '').replace(/<\/br\s*>/gi, '<br>').replace(/<(?=[가-힣])([^<>]*)>/g, '&lt;$1&gt;')
  const noEvents = fixed.replace(/\son[a-z]+\s*=\s*("[^"]*"|'[^']*')/gi, '')
  const imgs = Array.from(noEvents.matchAll(/<img[^>]+src=["']([^"']+)["'][^>]*>/gi), (x) => { try { return new URL(decode(x[1]), origin).toString() } catch { return '' } })
    .filter((u) => /^https?:\/\//.test(u) && !/ico|btn|icon|blank|kogl|opentype|codetype/i.test(u))
  const extra = cfg?.image?.exec(page)?.[1]
  if (extra) { try { imgs.unshift(new URL(decode(extra).replace(/;jsessionid=[^?"']*/i, ''), origin).toString().replace(/^http:\/\/www\.suwon\.go\.kr/, 'https://www.suwon.go.kr')) } catch { /* 주소를 못 읽으면 건너뜀 */ } }
  const uniq = imgs.filter((u, n) => imgs.indexOf(u) === n).map((src) => ({ src }))
  const paras = paragraphs(fixed.replace(/&amp;nbsp;/gi, '<br><br>').replace(/&amp;(lsquo|rsquo|ldquo|rdquo|middot|hellip|quot|#39);/gi, '&$1;').replace(/&nbsp;/gi, ' '))
  return paras.length ? build(paras, uniq, label) : null
}
