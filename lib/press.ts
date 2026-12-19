import type { SupabaseClient } from '@supabase/supabase-js'
import { PRESS_SOURCES, findPressSource, isForeignSource, isUsSource, type PressSource } from './press-sources'
import { parseAnsanDetail, parseAnsanList, parseBoardDetail, parseBoardList, parseIncheonList, parseSeoulList, parseJejuList, parseGyeongbukList, parseGnewsDetail, parseGnewsList, parseNttDetail, parseNttList, parsePyeongtaekList } from './press-local'

const UA = 'Mozilla/5.0 (compatible; IMCMS-PressReader/1.0)'
const STALE_MS = 10 * 60 * 1000

export type PressRelease = {
  id: string
  created_by?: string | null
  source_key: string
  source_name: string
  title: string
  link: string
  summary: string | null
  body_html: string | null
  image_url: string | null
  published_at: string | null
  quality?: 'ok' | 'poor' | null
}

function decode(s: string) {
  return s
    .replace(/&#x([0-9a-f]+);/gi, (_, h) => String.fromCodePoint(parseInt(h, 16)))
    .replace(/&#(\d+);/g, (_, d) => String.fromCodePoint(Number(d)))
    .replace(/&quot;/g, '"').replace(/&#39;|&apos;/g, "'").replace(/&lt;/g, '<').replace(/&gt;/g, '>')
    .replace(/&nbsp;|&ensp;|&emsp;|&thinsp;/g, ' ').replace(/&middot;/g, '·').replace(/&hellip;/g, '…').replace(/&ndash;|&mdash;/g, '-')
    .replace(/&lsquo;|&rsquo;/g, "'").replace(/&ldquo;|&rdquo;/g, '"')
    // 메일 광고에 많이 들어 있는 눈에 안 보이는 글자 (폭 없는 공백 등)
    .replace(/&(?:zwnj|zwj|shy|lrm|rlm);/g, '').replace(/[\u200B-\u200F\u2060\uFEFF\u00AD\u034F]/g, '')
    .replace(/&amp;/g, '&')
}

export function escapeHtml(s: string) {
  return s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;')
}

function stripTags(html: string) {
  return decode(html.replace(/<[^>]+>/g, ' ')).replace(/\s+/g, ' ').trim()
}

function tagText(block: string, name: string) {
  const m = block.match(new RegExp(`<${name}[^>]*>([\\s\\S]*?)</${name}>`, 'i'))
  if (!m) return ''
  return m[1].replace(/^\s*<!\[CDATA\[([\s\S]*?)\]\]>\s*$/, '$1').trim()
}

export function parseRss(xml: string) {
  return Array.from(xml.matchAll(/<item\b[\s\S]*?<\/item>/gi), (m) => {
    const b = m[0]
    const link = decode(tagText(b, 'link')).replace(/[?&]sourceType=rss\b/, '')
    return {
      guid: decode(tagText(b, 'guid')) || link,
      title: stripTags(decode(tagText(b, 'title'))),
      link,
      description: decode(tagText(b, 'description')),
      pubDate: tagText(b, 'pubDate'),
    }
  }).filter((i) => i.title && i.link)
}

async function fetchText(url: string, ms = 7000) {
  const ctrl = new AbortController()
  const timer = setTimeout(() => ctrl.abort(), ms)
  try {
    const res = await fetch(url, { headers: { 'User-Agent': UA }, signal: ctrl.signal, cache: 'no-store' })
    if (!res.ok) throw new Error(`HTTP ${res.status}`)
    return await res.text()
  } finally {
    clearTimeout(timer)
  }
}

export type PressRow = {
  source_key: string
  source_name: string
  guid: string
  title: string
  link: string
  summary: string | null
  body_html: string | null
  published_at: string | null
}

export type CollectResult = { key: string; ok: boolean; message: string | null; rows: PressRow[] }

// 출처 하나의 RSS를 읽어 저장할 행으로 바꾼다 (저장은 호출한 쪽에서)
export async function collectSource(s: PressSource): Promise<CollectResult> {
  try {
    // 지자체 게시판: 목록 페이지를 읽어 제목·날짜·상세 주소를 뽑는다 (본문은 열 때 가져온다)
    if (s.kind === 'gov') {
      const page = await fetchText(s.url, 15000)
      const rows = (s.adapter === 'ansan' ? parseAnsanList(page) : s.adapter === 'pyeongtaek' ? parsePyeongtaekList(page) : s.adapter === 'ntt' ? parseNttList(page, s.key, s.name, s.url) : s.adapter === 'board' ? parseBoardList(page, s.key, s.name, s.url) : s.adapter === 'incheon' ? parseIncheonList(page, s.key, s.name, s.url) : s.adapter === 'seoul' ? parseSeoulList(page, s.key, s.name, s.url) : s.adapter === 'jeju' ? parseJejuList(page, s.key, s.name, s.url) : s.adapter === 'gyeongbuk' ? parseGyeongbukList(page, s.key, s.name, s.url) : parseGnewsList(page, s.key, s.name)).slice(0, 40)
      if (!rows.length) throw new Error('목록에서 글을 찾지 못했습니다 (페이지 모양이 바뀌었을 수 있음)')
      return { key: s.key, ok: true, message: null, rows }
    }
    const items = parseRss(await fetchText(s.url)).slice(0, 40)
    const rows = items.map((i) => ({
      source_key: s.key,
      source_name: s.name,
      guid: i.guid,
      title: i.title,
      link: i.link,
      summary: stripTags(i.description).replace(/^.{0,30}?--\s*\(?뉴스와이어\)?\s*--\s*/, '').slice(0, 400) || null,
      body_html: s.kind === 'rss' ? i.description || null : null,
      published_at: i.pubDate && !Number.isNaN(Date.parse(i.pubDate)) ? new Date(i.pubDate).toISOString() : null,
    }))
    return { key: s.key, ok: true, message: null, rows }
  } catch (e) {
    const message = e instanceof Error ? (e.name === 'AbortError' ? '응답 시간 초과' : e.message) : '알 수 없는 오류'
    return { key: s.key, ok: false, message, rows: [] }
  }
}

// 한 번에 동시에 가져오는 출처 수와 전체 제한 시간. 출처가 200곳 가까이 늘면서 전부를 한꺼번에 요청하면
// 연결이 모자라 'fetch failed' 가 반 넘게 났다. 일정 수씩만 가져오고, 시간이 다 되면 남은 출처는 다음 번으로 미룬다
export const FETCH_POOL = 12
export const REFRESH_BUDGET_MS = 40_000

// items 를 pool 개씩 동시에 처리한다. budgetMs 가 지나면 아직 시작하지 않은 항목은 건너뛰고 그 개수를 돌려준다
export async function runPool<T>(items: T[], fn: (item: T) => Promise<void>, pool = FETCH_POOL, budgetMs = REFRESH_BUDGET_MS) {
  const queue = [...items]
  const started = Date.now()
  const worker = async () => {
    for (let it = queue.shift(); it !== undefined; it = queue.shift()) {
      await fn(it)
      if (Date.now() - started > budgetMs) return
    }
  }
  await Promise.all(Array.from({ length: Math.min(pool, queue.length) }, worker))
  return queue.length
}

// 오래된(10분) 출처만 다시 가져온다. 새 항목은 guid 기준으로 중복 없이 쌓인다
export async function refreshPress(supabase: SupabaseClient, force = false) {
  const { data: logs } = await supabase.from('press_fetch_log').select('source_key, fetched_at')
  const last = new Map((logs ?? []).map((l) => [l.source_key as string, new Date(l.fetched_at as string).getTime()]))
  // 가장 오래 못 받은 출처부터 (못 받은 적 없는 새 출처가 먼저)
  const due = PRESS_SOURCES.filter((s) => force || Date.now() - (last.get(s.key) ?? 0) > STALE_MS)
    .sort((a, b) => (last.get(a.key) ?? 0) - (last.get(b.key) ?? 0))

  await runPool(due, async (s) => {
    let r = await collectSource(s)
    if (r.rows.length) {
      const { error } = await supabase.from('press_releases').upsert(r.rows, { onConflict: 'guid', ignoreDuplicates: true })
      if (error) r = { ...r, ok: false, message: error.message }
    }
    await supabase.from('press_fetch_log').upsert({ source_key: s.key, fetched_at: new Date().toISOString(), ok: r.ok, message: r.message, item_count: r.ok ? r.rows.length : 0 })
  })
}

// <div …>가 시작하는 위치에서 짝이 맞는 </div> 바로 뒤 위치 (안쪽 div 개수를 센다)
function divEnd(s: string, start: number) {
  const re = /<div\b|<\/div>/gi
  re.lastIndex = start
  let depth = 0
  for (let m = re.exec(s); m; m = re.exec(s)) {
    depth += m[0][1] === '/' ? -1 : 1
    if (depth === 0) return m.index + m[0].length
  }
  return s.length
}

// 뉴스와이어 기사 페이지에서 본문과 사진(설명 포함)만 뽑아 문단 HTML로 만든다
export function newswireBody(page: string) {
  const open = '<section class="article_column">'
  const start = page.indexOf(open)
  if (start < 0) return null
  // 본문 뒤의 연락처·다른 보도자료·광고는 버린다
  const ends = ['</section>', '<div class="release-contact"', '<div class="release-source-news"']
    .map((m) => page.indexOf(m, start))
    .filter((i) => i > 0)
  let s = page.slice(start + open.length, ends.length ? Math.min(...ends) : undefined)

  // 사진 묶음(images_column > column_image > … )은 통째로 사진 자리표시로 바꾼다
  //   세로 사진은 class="images_column vertical"처럼 다른 이름이 붙으므로 class 앞부분만 본다
  const images: { src: string; caption: string; video?: string }[] = []
  for (let at = s.search(/<div class="images_column\b/); at >= 0; at = s.search(/<div class="images_column\b/)) {
    const end = divEnd(s, at)
    const block = s.slice(at, end)
    const marks = block.split(/(?=<div class="column_image\b)/).slice(1).flatMap((one) => {
      const desc = one.match(/<div class="desc">\s*(?:<span>)?([\s\S]*?)(?:<\/span>\s*)?<\/div>/)?.[1]
      // 유튜브 영상 칸: 영상으로 넣는다 (사진으로 넣으면 깨진다)
      const yt = /class="column_image[^"]*\byoutube\b/.test(one) ? (one.match(/youtube(?:-nocookie)?\.com\/(?:embed\/|watch\?v=)([\w-]{6,})/) ?? one.match(/youtu\.be\/([\w-]{6,})/))?.[1] : null
      if (yt) {
        images.push({ src: '', video: yt, caption: decode((desc ?? '').replace(/<[^>]+>/g, '')).trim() })
        return [`@@IMG${images.length - 1}@@`]
      }
      // 원본 크기(data-src)를 쓰고, 없으면 화면용 사진(img src)
      const src = one.match(/data-src="([^"]+)"/)?.[1] ?? one.match(/<img\b[^>]*\bsrc="([^"]+)"/)?.[1]
      if (!src || !/<img\b/.test(one)) return []
      const alt = one.match(/<img\b[^>]*\balt="([^"]*)"/)?.[1]
      images.push({ src: decode(src), caption: decode((desc ?? alt ?? '').replace(/<[^>]+>/g, '')).trim() })
      return [`@@IMG${images.length - 1}@@`]
    })
    s = `${s.slice(0, at)}\n\n${marks.join('\n\n')}\n\n${s.slice(end)}`
  }
  // 묶음 밖에 따로 있는 기사 사진(class="pic_…")도 놓치지 않는다
  s = s.replace(/<img\b[^>]*\bclass="pic_[^"]*"[^>]*>/g, (tag) => {
    const src = tag.match(/\bsrc="([^"]+)"/)?.[1]
    if (!src) return ''
    images.push({ src: decode(src), caption: decode(tag.match(/\balt="([^"]*)"/)?.[1] ?? '').trim() })
    return `\n\n@@IMG${images.length - 1}@@\n\n`
  })
  s = s.replace(/<br\s*\/?>/gi, '\n').replace(/<[^>]+>/g, '')
  s = decode(s).replace(/[ \t]+/g, ' ')

  const blocks = s.split(/\n\s*\n/).map((b) => b.replace(/\s*\n\s*/g, ' ').trim()).filter(Boolean)
  if (blocks[0]) blocks[0] = blocks[0].replace(/^.{0,30}?--\s*\(?뉴스와이어\)?\s*--\s*/, '')

  const html = blocks
    .map((b) => {
      const m = b.match(/^@@IMG(\d+)@@$/)
      if (!m) return `<p>${escapeHtml(b)}</p>`
      const img = images[Number(m[1])]
      const cap = img.caption ? `<p><em>▲ ${escapeHtml(img.caption)}</em></p>` : ''
      if (img.video) return `<div data-youtube-video=""><iframe src="https://www.youtube-nocookie.com/embed/${img.video}" width="640" height="360" allowfullscreen></iframe></div>${cap}`
      return `<img src="${escapeHtml(img.src)}" alt="${escapeHtml(img.caption)}">${cap}`
    })
    .join('')
  return { html, image: images.find((i) => !i.video)?.src ?? null }
}

// 목록에는 요약만 있으므로, 처음 열 때 전문을 가져와 저장해 둔다
//   예전 방식으로 읽어 세로 사진 등을 놓친 보도자료(사진 없음 + image_url 비어 있음)도 한 번 다시 읽는다.
//   다시 읽은 뒤 사진이 없으면 image_url을 ''로 두어 다음부터는 다시 읽지 않는다
export type BodySaver = (id: string, patch: { body_html: string | null; image_url: string | null }) => PromiseLike<unknown>
export async function ensureFullBody(supabase: SupabaseClient, r: PressRelease, saveTo?: BodySaver): Promise<PressRelease> {
  // 기본은 로그인한 사람의 연결로 바로 저장. 로그인 없는 예약 작업(품질 판정)은 저장 방법을 따로 넘긴다
  const save: BodySaver = saveTo ?? ((id, patch) => supabase.from('press_releases').update(patch).eq('id', id))
  if (isForeignSource(r.source_key)) {
    const us = isUsSource(r.source_key)
    // 해외 언론: 본문 글만 (사진은 그 언론사 저작물이라 가져오지 않는다)
    //   미국 출처(보도자료·기관 소식)는 언론에 쓰라고 낸 자료라 함께 실린 사진을 가져온다 (아직 사진이 없으면 다시 읽는다)
    if (r.body_html && !(us && !/<img\b/.test(r.body_html))) return r
    try {
      const page = await fetchText(r.link, 8000)
      const text = foreignBody(page)
      const photos = us ? usPhotos(page, findPressSource(r.source_key)?.outlet ?? r.source_name) : ''
      const html = text ? photos + text : r.body_html
      if (!html) return r
      const image = us ? (/<img[^>]+src="([^"]+)"/.exec(photos)?.[1] ?? '') : ''
      await save(r.id, { body_html: html, image_url: image })
      return { ...r, body_html: html, image_url: image }
    } catch {
      return r
    }
  }
  const src = findPressSource(r.source_key)
  if (src?.kind === 'gov') {
    // 경북은 상세를 가져오지 못한다 (목록 요약만 있음). 평택시는 view.do?idx=… 주소로 열린다
    // 평택시 예전 자료는 링크가 목록 주소라 상세를 열지 못하므로 건너뛴다 (새로 모으는 자료부터 상세 주소)
    if (r.body_html || src.adapter === 'gyeongbuk' || (src.adapter === 'pyeongtaek' && !/[?&]idx=\d+/.test(r.link))) return r
    try {
      const page = await fetchText(r.link, 12000)
      const label = r.source_name.replace(/ 보도자료.*$/, '')
      const parsed = src.adapter === 'ansan' ? parseAnsanDetail(page, label) : src.adapter === 'ntt' ? parseNttDetail(page, new URL(r.link).origin, label) : (src.adapter === 'board' || src.adapter === 'incheon' || src.adapter === 'seoul' || src.adapter === 'jeju' || src.adapter === 'pyeongtaek') ? parseBoardDetail(page, r.source_key, new URL(r.link).origin, label) : parseGnewsDetail(page, label)
      if (!parsed) return r
      await save(r.id, { body_html: parsed.html, image_url: parsed.image })
      return { ...r, body_html: parsed.html, image_url: parsed.image }
    } catch {
      return r
    }
  }
  if (src?.kind !== 'newswire') return r
  const missedPhotos = !!r.body_html && r.image_url === null && !/<img\b|data-youtube-video/.test(r.body_html)
  if (r.body_html && !missedPhotos) return r
  try {
    const parsed = newswireBody(await fetchText(r.link, 8000))
    if (!parsed) return r
    const image = parsed.image ?? ''
    await save(r.id, { body_html: parsed.html, image_url: image })
    return { ...r, body_html: parsed.html, image_url: image }
  } catch {
    return r
  }
}

// 미국 출처 기사 페이지의 대표 사진(og:image)과 보도자료에 실린 사진(PR Newswire 멀티미디어) 최대 3장 → 사진 블록 HTML
export function usPhotos(page: string, credit: string) {
  const urls: string[] = []
  const add = (u: string | undefined) => {
    if (!u) return
    const url = decode(u).replace(/&amp;/g, '&').trim()
    if (!/^https:\/\//.test(url) || /logo|icon|sprite|avatar|pixel|1x1/i.test(url)) return
    if (!urls.some((x) => x.split('?')[0] === url.split('?')[0])) urls.push(url)
  }
  add(/<meta[^>]+property=["']og:image["'][^>]+content=["']([^"']+)["']/i.exec(page)?.[1] ?? /<meta[^>]+content=["']([^"']+)["'][^>]+property=["']og:image["']/i.exec(page)?.[1])
  for (const m of page.matchAll(/<img[^>]+src=["'](https:\/\/mmx\.prnewswire\.com\/media\/[^"']+)["']/gi)) add(m[1])
  return urls.slice(0, 3).map((u) => `<img src="${escapeHtml(u)}" alt=""><p><em>▲ Photo provided by ${escapeHtml(credit)}</em></p>`).join('')
}

// 해외 언론 기사 페이지에서 본문 글만: 구조화 데이터(JSON-LD)의 articleBody → 없으면 긴 <p> 문단
export function foreignBody(page: string) {
  const find = (v: unknown): string | null => {
    if (!v || typeof v !== 'object') return null
    if (Array.isArray(v)) { for (const x of v) { const f = find(x); if (f) return f } return null }
    const o = v as Record<string, unknown>
    if (typeof o.articleBody === 'string' && o.articleBody.trim().length > 200) return o.articleBody
    for (const k of Object.keys(o)) { const f = find(o[k]); if (f) return f }
    return null
  }
  let text: string | null = null
  for (const m of page.matchAll(/<script[^>]+application\/ld\+json[^>]*>([\s\S]*?)<\/script>/gi)) {
    try { text = find(JSON.parse(m[1])) } catch { /* 깨진 JSON 은 건너뛴다 */ }
    if (text) break
  }
  const clean = (list: string[]) => list.map((p) => p.replace(/\s+/g, ' ').trim()).filter((p) => p.length >= 40 && !/^(Sign up|Subscribe|Advertisement|Read more|Click here)/i.test(p))
  // articleBody 는 줄바꿈 없이 한 덩어리인 곳이 많아, 문장 3개씩 묶어 문단으로 나눈다
  const fromLd = (() => {
    if (!text) return []
    const body = decode(text.replace(/<[^>]+>/g, ' '))
    if (/\n/.test(body)) return clean(body.split(/\n+/))
    const sentences = body.replace(/([.!?][”"’]?)(?=[A-Z“"‘])/g, '$1 ').split(/(?<=[.!?][”"’]?)\s+(?=[A-Z“"‘])/)
    const out: string[] = []
    for (let i = 0; i < sentences.length; i += 3) out.push(sentences.slice(i, i + 3).join(' '))
    return clean(out)
  })()
  const fromP = clean(Array.from(page.matchAll(/<p\b[^>]*>([\s\S]*?)<\/p>/gi), (m) => stripTags(m[1])))
  const size = (l: string[]) => l.reduce((n, p) => n + p.length, 0)
  const paras = size(fromLd) >= size(fromP) ? fromLd : fromP
  if (!paras.length) return null
  return paras.slice(0, 40).map((p) => `<p>${escapeHtml(p)}</p>`).join('')
}

// AI에 보낼 본문: 사진·태그는 빼고 문단만 남긴다
export function htmlToText(html: string) {
  return decode(
    html
      // 메일(HTML 전용)에는 머리글·스타일·스크립트·주석이 들어 있어 글자로 남지 않게 통째로 뺀다
      .replace(/<!--[\s\S]*?-->/g, '')
      .replace(/<(head|style|script|title)\b[\s\S]*?<\/\1\s*>/gi, '')
      .replace(/<img[^>]*>/gi, '')
      .replace(/<p><em>▲[\s\S]*?<\/em><\/p>/g, '')
      .replace(/<\/(p|h\d|li|blockquote)>|<br\s*\/?>/gi, '\n\n')
      .replace(/<[^>]+>/g, '')
  )
    .split(/\n\s*\n/)
    .map((p) => p.replace(/\s+/g, ' ').trim())
    .filter(Boolean)
    .join('\n\n')
}

// 메일로 받은 보도자료: 메일 본문(전달 글) 뒤에 첨부 문서 내용이 붙어 있으면 둘을 나눠 AI에 알려 준다 (ensureEmailText 가 넣는 표시 기준)
const ATTACH_MARK = '<hr><p><strong>첨부파일 내용 ('
export function pressTextForAi(html: string) {
  const at = html.indexOf(ATTACH_MARK)
  if (at < 0) return htmlToText(html)
  const cover = htmlToText(html.slice(0, at))
  const docs = html.slice(at).split('<hr>').filter(Boolean).map((part) => {
    const name = part.match(/^<p><strong>첨부파일 내용 \(([\s\S]*?)\)<\/strong><\/p>/)?.[1] ?? '첨부 문서'
    return `[첨부 문서: ${decode(name)}]\n${htmlToText(part.replace(/^<p><strong>[\s\S]*?<\/strong><\/p>/, ''))}`
  })
  return `[메일 본문]\n${cover || '(없음)'}\n\n${docs.join('\n\n')}`
}

// 보도자료를 낸 곳 이름 (AI 초안에 출처로 알려 준다)
export function sourceLabel(r: Pick<PressRelease, 'source_key' | 'source_name'>) {
  if (r.source_key.startsWith('nw-')) return '뉴스와이어'
  if (r.source_key.startsWith('kr-')) return '정책브리핑'
  if (isForeignSource(r.source_key)) return findPressSource(r.source_key)?.outlet ?? r.source_name.replace(/^해외 · /, '')
  return r.source_name
}

// 붙여넣은 글을 문단 HTML로 (빈 줄로 나뉘어 있으면 빈 줄, 아니면 줄바꿈 기준)
export function textToParagraphs(text: string) {
  const clean = text.replace(/\r\n?/g, '\n').trim()
  const parts = /\n\s*\n/.test(clean) ? clean.split(/\n\s*\n/) : clean.split('\n')
  return parts.map((p) => p.replace(/\s*\n\s*/g, ' ').trim()).filter(Boolean)
}

export const MANUAL_SOURCE = 'manual'

