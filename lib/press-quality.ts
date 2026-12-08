// 보도자료함에 올릴 만한 자료인지 판정한다: 글이 어느 정도 길고, 사진이 있어야 한다
//   · 한국어 글: 공백을 뺀 글자 500자 이상 (지자체 포함. 2026-12 상향) / 영문 글: 150단어 이상
//   · '첨부파일 참조·갈음' 안내뿐인 자료(내용이 hwpx 등 첨부에만 있음)는 글이 얼마 안 되면 제외
//   · 사진: image_url 이 있거나 본문에 <img> 가 있어야 한다. 한국·미국·해외 언론 모두 같다 (예전에는 해외 언론은 사진 조건을 보지 않았다)
//   · 직접 등록·메일로 받은 자료는 판정하지 않는다 (사람이 직접 넣은 자료)

export const MIN_KO_CHARS = 500
// 지자체(lg-)도 같은 기준 (예전 200자 → 500자: 짧은 자료로는 1,000자 기사를 쓸 수 없고 AI가 지어내 늘리게 된다)
export const MIN_KO_CHARS_GOV = 500
export const MIN_EN_WORDS = 150

export type Quality = { ok: boolean; note: string }

// 사진이 아닌 그림: 공공누리(KOGL) 이용허락 마크, 로고, 아이콘 등. 이런 그림은 보도자료 사진으로 세지 않는다
export const isNonPhotoImage = (src: string) => /kogl|opentype|codetype|logo|icon|sprite|avatar|pixel|1x1|btn_|\/ico_|blank|noimg|no_image|noimage/i.test(src)

const plain = (html: string) =>
  html.replace(/<(script|style)\b[\s\S]*?<\/\1>/gi, ' ').replace(/<[^>]+>/g, ' ').replace(/&nbsp;/g, ' ').replace(/&[a-z#0-9]+;/gi, ' ').replace(/\s+/g, ' ').trim()

export function judgePress(sourceKey: string, bodyHtml: string | null, imageUrl: string | null): Quality {
  const html = bodyHtml ?? ''
  const text = plain(html)
  if (!text) return { ok: false, note: '본문 없음' }
  const hangul = (text.match(/[가-힣]/g) ?? []).length
  const korean = hangul >= text.replace(/\s/g, '').length * 0.3
  if (korean) {
    const n = text.replace(/\s/g, '').length
    const min = sourceKey.startsWith('lg-') ? MIN_KO_CHARS_GOV : MIN_KO_CHARS
    if (n < min) return { ok: false, note: `글이 짧음 (${n}자)` }
    if (n < 1500 && /첨부\s*(파일)?[^.]{0,12}(참조|참고|갈음|확인)|붙임[^.]{0,8}(참조|참고)/.test(text)) return { ok: false, note: `첨부파일에 내용이 있는 자료 (${n}자)` }
  } else {
    const w = text.split(' ').length
    if (w < MIN_EN_WORDS) return { ok: false, note: `글이 짧음 (${w}단어)` }
  }
  const hasMain = !!(imageUrl && imageUrl.trim()) && !isNonPhotoImage(imageUrl)
  const hasInline = Array.from(html.matchAll(/<img\b[^>]*?\bsrc=["']([^"']+)["']/gi)).some((m) => !isNonPhotoImage(m[1]))
  if (!hasMain && !hasInline) return { ok: false, note: '사진 없음' }
  return { ok: true, note: '' }
}
