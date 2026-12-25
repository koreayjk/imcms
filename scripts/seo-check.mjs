#!/usr/bin/env node
// 매체 하나의 "검색엔진이 읽는 쪽" 점검 (읽기 전용, 로그인 필요 없음)
//   사용: node scripts/seo-check.mjs newstoday.ai.kr [chunghyup.com ...]
//   구글봇 모양으로 홈·robots.txt·사이트맵·기사 1건을 열어 보고 문제를 한 줄씩 보여 준다.
//   서치콘솔·서치어드바이저 안쪽(색인 상태, 사이트맵 읽은 날짜)은 docs/검색등록-점검-크롬확장.md 로 따로 본다.
const UA = 'Mozilla/5.0 (compatible; Googlebot/2.1; +http://www.google.com/bot.html)'
const get = async (url) => {
  const t = Date.now()
  try {
    const r = await fetch(url, { headers: { 'User-Agent': UA }, redirect: 'follow', signal: AbortSignal.timeout(40_000) })
    const text = await r.text()
    return { status: r.status, text, ms: Date.now() - t, url: r.url }
  } catch (e) { return { status: 0, text: '', ms: Date.now() - t, url, error: String(e.message ?? e) } }
}
const meta = (h, re) => (h.match(re) ?? [])[1]

for (const host of process.argv.slice(2)) {
  const base = `https://${host.replace(/^https?:\/\//, '').replace(/\/.*$/, '')}`
  const rows = []
  const row = (ok, name, detail = '') => rows.push(`${ok === true ? '정상' : ok === false ? '문제' : '확인'}  ${name}${detail ? ' — ' + detail : ''}`)

  const home = await get(`${base}/`)
  row(home.status === 200, '홈 열림', `${home.status} ${home.ms}ms ${(home.text.length / 1024).toFixed(0)}KB`)
  const robotsMeta = meta(home.text, /<meta name="robots" content="([^"]+)"/)
  row(/index/.test(robotsMeta ?? '') && !/noindex/.test(robotsMeta ?? ''), '홈 robots 메타', robotsMeta ?? '없음(검색 노출 꺼짐이면 정상)')
  row(/<link rel="canonical"/.test(home.text), '홈 canonical')
  const h1 = (home.text.match(/<h1[\s>]/g) ?? []).length
  row(h1 === 1, '홈 H1 개수', String(h1))
  row(/name="google-site-verification"/.test(home.text), '구글 소유 확인 태그')
  row(/naver-site-verification/.test(home.text), '네이버 소유 확인 태그')
  const sameAs = (home.text.match(/"sameAs":\[([^\]]*)\]/) ?? [])[1]
  row(null, '스키마 sameAs(SNS 링크)', sameAs ? `${sameAs.split(',').length}개` : '없음 — 홈페이지 설정에 SNS 주소를 넣으면 채워짐')

  const robots = await get(`${base}/robots.txt`)
  row(robots.status === 200 && /^Allow: \//m.test(robots.text) && !/^Disallow: \/\s*$/m.test(robots.text), 'robots.txt', `${robots.status}, Sitemap 줄 ${(robots.text.match(/^Sitemap:/gm) ?? []).length}개`)

  const sm = await get(`${base}/sitemap.xml`)
  const news = [...sm.text.matchAll(/<loc>([^<]*\/news\/[^<]+)<\/loc><lastmod>([^<]+)/g)]
  const dates = news.map((m) => m[2]).sort()
  row(sm.status === 200 && news.length > 0, 'sitemap.xml', `${sm.status}, 기사 ${news.length}건${dates.length ? ` (${dates[0].slice(0, 10)}~${dates[dates.length - 1].slice(0, 10)})` : ''}`)
  const ns = await get(`${base}/news-sitemap.xml`)
  row(ns.status === 200 || ns.status === 404, 'news-sitemap.xml', `${ns.status}, 최근 기사 ${(ns.text.match(/<url>/g) ?? []).length}건`)

  const art = news[0]?.[1]
  if (art) {
    const a = await get(art)
    const am = meta(a.text, /<meta name="robots" content="([^"]+)"/)
    row(a.status === 200 && /<link rel="canonical"/.test(a.text) && !/noindex/.test(am ?? ''), '기사 1건', `${a.status} ${a.ms}ms, robots ${am ?? '없음'}, canonical ${/<link rel="canonical"/.test(a.text) ? '있음' : '없음'}, NewsArticle ${/"@type":"NewsArticle"/.test(a.text) ? '있음' : '없음'}`)
  }
  console.log(`\n■ ${base}\n${rows.map((r) => '  ' + r).join('\n')}`)
}
