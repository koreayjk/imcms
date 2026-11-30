'use client'

import { useState, useTransition } from 'react'
import { setMediaAutoDelete } from '@/app/(main)/media/actions'
import { useT, useCmsLang } from '@/components/cms/CmsLang'

// 저장 파일 화면의 "쓰지 않는 사진 7일 뒤 자동 삭제" 체크박스 (편집장 이상만 바꾼다)
export default function MediaAutoDelete({ outletId, enabled, canEdit }: { outletId: string; enabled: boolean; canEdit: boolean }) {
  const t = useT()
  const lang = useCmsLang()
  const [on, setOn] = useState(enabled)
  const [err, setErr] = useState('')
  const [pending, start] = useTransition()

  function change(next: boolean) {
    if (next && !window.confirm(lang === 'en'
      ? 'Turn on auto-delete? Photos that were uploaded more than 7 days ago and are not used anywhere will be deleted in the next daily cleanup (about 4 a.m. KST). Deleted photos cannot be recovered.'
      : '자동 삭제를 켤까요? 올린 지 7일이 지났고 어디에도 쓰이지 않는 사진은 다음 정리(매일 새벽 4시경) 때 지워집니다. 지운 사진은 되돌릴 수 없습니다.')) return
    setErr('')
    const before = on
    setOn(next)
    start(async () => {
      const r = await setMediaAutoDelete(outletId, next)
      if (r.error) { setOn(before); setErr(r.error) }
    })
  }

  return (
    <div className="mt-3 rounded-lg border border-line bg-white px-4 py-3 text-[13px]">
      <label className={`flex items-start gap-2 ${canEdit ? 'cursor-pointer' : ''}`}>
        <input type="checkbox" checked={on} disabled={!canEdit || pending} onChange={(e) => change(e.target.checked)} className="mt-0.5 h-4 w-4" />
        <span>
          <b>{t('기사에 쓰지 않은 사진은 올린 지 7일 뒤 자동으로 지우기', 'Automatically delete photos not used in any story 7 days after upload')}</b>
          <span className="mt-0.5 block text-muted">
            {t('기사·광고·로고·홈 편집·번역본에 쓰는 사진은 지우지 않습니다. 매일 새벽에 정리하며, 지운 사진은 되돌릴 수 없습니다.', 'Photos used in stories, ads, the logo, home layout, or translations are never deleted. Cleanup runs every night, and deleted photos cannot be recovered.')}
            {!canEdit && ` ${t('(편집장 이상만 바꿀 수 있습니다)', '(Only editors-in-chief and above can change this.)')}`}
          </span>
        </span>
      </label>
      {err && <p role="alert" className="mt-2 text-danger">{err}</p>}
    </div>
  )
}
