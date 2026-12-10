// AI 초안(문단 + 표)을 기사 본문 HTML 조각으로 만든다.
//   조각 배열의 0번은 첫 문단이다. 호출하는 쪽이 첫 문단 뒤에 사진을 끼우므로(`[조각[0], 사진, ...조각.slice(1)]`),
//   표는 항상 둘째 문단 이후에 놓는다 (리드와 사진 사이에 표가 끼지 않게).
import type { AiDraft } from './ai-draft'

const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;')

export function tableHtml(t: NonNullable<AiDraft['tables']>[number]) {
  const head = `<tr>${t.headers.map((h) => `<th>${esc(h)}</th>`).join('')}</tr>`
  const rows = t.rows.map((r) => `<tr>${r.map((c) => `<td>${esc(c)}</td>`).join('')}</tr>`).join('')
  const cap = [t.caption, t.source ? `자료: ${t.source}` : ''].filter(Boolean).join(' · ')
  return `<table><tbody>${head}${rows}</tbody></table>${cap ? `<p><em>▲ ${esc(cap)}</em></p>` : ''}`
}

export function draftBlocks(paragraphs: string[], tables: AiDraft['tables']): string[] {
  const paras = paragraphs.map((p) => `<p>${esc(p)}</p>`)
  const out: string[] = []
  const byAfter = new Map<number, string[]>()
  for (const t of tables ?? []) {
    // after: 이 번호(1부터)의 문단 바로 뒤. 없거나 범위를 벗어나면 가운데쯤. 첫 문단 뒤는 사진 자리라 2번 이상만
    const want = Number.isInteger(t.after) ? (t.after as number) : Math.ceil(paras.length / 2)
    const at = Math.min(Math.max(2, want), Math.max(2, paras.length))
    byAfter.set(at, [...(byAfter.get(at) ?? []), tableHtml(t)])
  }
  paras.forEach((p, i) => {
    out.push(p)
    const extra = byAfter.get(i + 1)
    if (extra) out.push(...extra)
  })
  return out
}
