// 기자 이름 표기: 사람 이름이면 "이름 기자", 매체·기관 이름으로 올린 기사는 "기자"를 붙이지 않는다
//   (예: 계정 이름이 "미래농업매거진"이면 "[미래농업매거진=미래농업매거진 기자]" 가 아니라 "[미래농업매거진]")
//   사람인지 아닌지는 이름 모양으로 가린다: 한글 2~4자 / 영문 이름(단어 1~4개)이면 사람, 그 밖에 매체 이름과 같거나 기관 낱말(협회·신문·매거진·뉴스·센터·관리자 …)이 들어 있거나 길면 기관.
const ORG_WORDS = /(협회|경영|신문|매거진|뉴스|타임즈|타임스|미디어|방송|편집|위원회|센터|회사|주식회사|연합|재단|공사|공단|연구소|학회|조합|본부|운영|관리자|㈜|\(주\)|times|news|media|magazine|press|daily|journal|association|admin|newsroom|desk|team)/i

const squash = (s: string) => s.replace(/\s+/g, '').toLowerCase()

export function isPersonName(name: string | null | undefined, outletName?: string | null): boolean {
  const n = (name ?? '').trim()
  if (!n) return true
  const o = squash(outletName ?? '')
  if (o && (squash(n) === o || (n.length >= 3 && (o.includes(squash(n)) || squash(n).includes(o))))) return false
  if (ORG_WORDS.test(n)) return false
  if (/^[가-힣]{2,4}$/.test(n)) return true
  if (n.length <= 40 && /^[A-Za-z][A-Za-z.'-]*( [A-Za-z][A-Za-z.'-]*){0,3}$/.test(n)) return true
  return false
}

// 화면에 보이는 기자 표기 ("이문희 기자" / "미래농업매거진")
export function bylineLabel(name: string | null | undefined, outletName?: string | null): string {
  const n = (name ?? '').trim()
  if (!n) return ''
  return isPersonName(n, outletName) ? `${n} 기자` : n
}

// 본문 첫머리 표기 "[매체=이름 기자]" (기관·매체 이름이면 "[매체=이름]", 매체 이름과 같으면 "[매체]")
export function bylineTag(outletName: string | null | undefined, name: string | null | undefined): string {
  const o = (outletName ?? '').trim()
  const n = (name ?? '').trim()
  if (isPersonName(n, o)) return `[${o ? `${o}=` : ''}${n} 기자]`
  if (!n || (o && squash(n) === squash(o))) return o ? `[${o}]` : ''
  return `[${o ? `${o}=` : ''}${n}]`
}
