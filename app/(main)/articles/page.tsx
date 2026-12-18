import Link from 'next/link'
import { cookies } from 'next/headers'
import { getCmsContext } from '@/lib/cms'
import { formatDateTime, isScheduled } from '@/lib/format'
import { ImageIcon } from '@/components/cms/icons'
import { statusLabel, type ArticleStatus } from '@/lib/types'
import { getT } from '@/lib/cms-t'
import PendingButton from '@/components/cms/PendingButton'
import { deleteArticle, setArchived } from './actions'
import CopyLinkButton from '@/components/cms/CopyLinkButton'
import { BulkReview, BulkCheck, type BulkItem } from '@/components/cms/BulkReview'
import PageSizeSelect from '@/components/cms/PageSizeSelect'
import { pageSizeFrom } from '@/lib/list-size'
import { bylineLabel } from '@/lib/byline'

const TABS: (ArticleStatus | 'all')[] = ['all', 'draft', 'in_review', 'rejected', 'published', 'archived']
// 한 쪽에 보일 기사 수: 기본 30, 고른 값은 쿠키에 기억 (PageSizeSelect)
const SIZE_COOKIE = 'im_articles_size'

type Props = { searchParams: Promise<{ status?: string; q?: string; mine?: string; page?: string; deleted?: string; archived?: string; restored?: string }> }

export default async function ArticlesPage(props: Props) {
  const searchParams = await props.searchParams
  const { supabase, user, outletId, isEditorPlus, trial } = await getCmsContext()
  const { t, lang } = await getT()

  const status = TABS.includes(searchParams.status as ArticleStatus) ? (searchParams.status as ArticleStatus) : undefined
  const q = searchParams.q?.trim().slice(0, 100) || undefined
  const mineOnly = searchParams.mine === '1' || !isEditorPlus
  const page = Math.max(1, Number(searchParams.page) || 1)
  const PAGE_SIZE = pageSizeFrom((await cookies()).get(SIZE_COOKIE)?.value)

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const scoped = (query: any) => {
    let out = query
    if (mineOnly) out = out.eq('author_id', user.id)
    if (outletId) out = out.eq('outlet_id', outletId)
    return out
  }

  let listQuery = scoped(
    supabase
      .from('articles')
      .select('id, title, status, thumbnail_url, view_count, updated_at, published_at, reject_reason, is_featured, author_id, byline, ai_notes, author:profiles!articles_author_id_fkey(full_name), category:categories(name)', q ? { count: 'exact' } : undefined)
  )
  if (status) listQuery = listQuery.eq('status', status)
  else listQuery = listQuery.neq('status', 'archived') // 전체에는 보관 기사를 섞지 않는다 (보관 탭에서 본다)
  if (q) listQuery = listQuery.ilike('title', `%${q.replace(/[\\%_]/g, (c) => `\\${c}`)}%`)

  // 탭 숫자(전체·작성중·승인신청…)는 한 번에 센다 (speed-rls.sql 전이면 예전처럼 탭마다 센다)
  //   제목 검색 중에는 검색 결과 건수가 따로 필요해 목록 조회에서 센다
  const [{ data, count: searchCount }, countsRes] = await Promise.all([
    listQuery.order('updated_at', { ascending: false }).range((page - 1) * PAGE_SIZE, page * PAGE_SIZE - 1),
    supabase.rpc('article_status_counts', { o: outletId ?? null, mine: mineOnly }),
  ])
  let byStatus: Record<string, number>
  if (!countsRes.error) {
    byStatus = Object.fromEntries(((countsRes.data ?? []) as { status: string; n: number | string }[]).map((r) => [r.status, Number(r.n)]))
  } else {
    const olds = await Promise.all(TABS.filter((s) => s !== 'all').map((s) => scoped(supabase.from('articles').select('id', { count: 'exact', head: true })).eq('status', s)))
    byStatus = Object.fromEntries(TABS.filter((s) => s !== 'all').map((s, i) => [s, olds[i].count ?? 0]))
  }
  const tabCounts = TABS.map((s) => ({ count: s === 'all' ? Object.entries(byStatus).filter(([k]) => k !== 'archived').reduce((a, [, b]) => a + b, 0) : byStatus[s] ?? 0 }))
  const count = q ? searchCount : status ? byStatus[status] ?? 0 : tabCounts[0].count

  const rows = (data ?? []) as any[]
  // 골라서 한꺼번에: 승인·반려(편집장 이상, 승인신청 기사) · 삭제(본인 기사 또는 편집장 이상)
  const bulk: BulkItem[] = rows.map((a) => ({
    id: a.id, title: a.title, status: a.status, publishedAt: a.published_at ?? null, hasSection: !!a.category,
    canDelete: a.author_id === user.id || isEditorPlus,
  }))
  const pages = Math.max(1, Math.ceil((count ?? 0) / PAGE_SIZE))
  const href = (params: Record<string, string | undefined>) => {
    const sp = new URLSearchParams()
    const merged = { mine: mineOnly && isEditorPlus ? '1' : undefined, status, q, ...params }
    Object.entries(merged).forEach(([k, v]) => v && sp.set(k, v))
    const s = sp.toString()
    return `/articles${s ? `?${s}` : ''}`
  }

  return (
    <div className="mx-auto max-w-[1280px] px-4 py-5 md:px-8 md:py-8">
      <div className="mb-5 flex items-end justify-between gap-3 md:mb-6">
        <div>
          <h1 className="text-[22px] font-bold tracking-tight">{t('기사목록', 'Stories')}</h1>
          {isEditorPlus && (
            <div className="mt-2 flex gap-1 text-[13px]">
              <Link href={href({ mine: undefined, page: undefined })} className={`rounded px-2.5 py-1 ${!mineOnly ? 'bg-ink text-white' : 'text-muted hover:text-ink'}`}>{t('편집국 전체', 'Whole newsroom')}</Link>
              <Link href={href({ mine: '1', page: undefined })} className={`rounded px-2.5 py-1 ${mineOnly ? 'bg-ink text-white' : 'text-muted hover:text-ink'}`}>{t('내 기사', 'My stories')}</Link>
            </div>
          )}
        </div>
        <Link href="/articles/new" className="btn-primary shrink-0 px-4 py-2.5 md:px-5">{t('+ 기사쓰기', '+ Write')}</Link>
      </div>

      {searchParams.deleted && (
        <p role="status" className="mb-4 rounded-lg border border-line bg-white px-5 py-3 text-[13.5px]">{t('기사를 삭제했습니다.', 'The story was deleted.')}</p>
      )}

      {searchParams.archived && (
        <p role="status" className="mb-4 rounded-lg border border-line bg-white px-5 py-3 text-[13.5px]">{t('기사를 보관했습니다. 홈페이지에서는 내려갔고, 보관 탭에서 다시 볼 수 있습니다.', 'The story was archived. It is off the site and can be found in the Archived tab.')}</p>
      )}
      {searchParams.restored && (
        <p role="status" className="mb-4 rounded-lg border border-line bg-white px-5 py-3 text-[13.5px]">{t('보관한 기사를 꺼냈습니다. 작성중 상태입니다.', 'The story was restored as a draft.')}</p>
      )}

      <section className="rounded-lg border border-line bg-white">
        <div className="flex flex-wrap items-center justify-between gap-x-3 border-b border-line px-2 md:px-5">
          <nav className="-mx-2 flex max-w-full overflow-x-auto px-2 md:mx-0 md:px-0" aria-label={t('기사 상태', 'Story status')}>
            {TABS.map((s, i) => {
              const active = s === 'all' ? !status : status === s
              return (
                <Link
                  key={s}
                  href={href({ status: s === 'all' ? undefined : s, page: undefined })}
                  aria-current={active ? 'page' : undefined}
                  className={`-mb-px shrink-0 whitespace-nowrap border-b-2 px-2.5 py-3.5 text-[14px] md:px-4 ${active ? 'border-ink font-bold text-ink' : 'border-transparent text-muted hover:text-ink'}`}
                >
                  {s === 'all' ? t('전체', 'All') : statusLabel(s, lang)}
                  <span className="ml-1.5 text-[12px] tabular-nums opacity-60">{tabCounts[i].count ?? 0}</span>
                </Link>
              )
            })}
          </nav>
          <form action="/articles" className="flex w-full items-center gap-2 px-2 py-2 md:w-auto md:px-0">
            {mineOnly && isEditorPlus && <input type="hidden" name="mine" value="1" />}
            {status && <input type="hidden" name="status" value={status} />}
            <label htmlFor="list-q" className="sr-only">{t('제목 검색', 'Search titles')}</label>
            <input id="list-q" name="q" defaultValue={q} placeholder={t('제목 검색', 'Search titles')} className="field-input h-9 min-w-0 flex-1 py-1.5 md:w-56 md:flex-none" />
            <button type="submit" className="btn-secondary h-9 py-1.5">{t('검색', 'Search')}</button>
            {q && <Link href={href({ q: undefined, page: undefined })} className="text-[12.5px] text-muted hover:text-ink">{t('초기화', 'Reset')}</Link>}
          </form>
        </div>

        {rows.length ? (
          <BulkReview items={bulk} canReview={isEditorPlus} moderated={!!trial}>
          <ul className="divide-y divide-line">
            {rows.map((a) => (
              <li key={a.id} className="group flex flex-wrap items-center gap-x-3 gap-y-1 px-4 py-3.5 hover:bg-[#F8F9FA] md:flex-nowrap md:gap-4 md:px-5">
                <BulkCheck id={a.id} title={a.title} />
                {isScheduled(a)
                  ? <span className="status-badge status-scheduled w-[64px] shrink-0 justify-center whitespace-nowrap" title={lang === 'en' ? `Goes live ${formatDateTime(a.published_at, lang)}` : `${formatDateTime(a.published_at)} 공개 예정`}>{t('예약', 'Scheduled')}</span>
                  : <span className={`status-badge status-${a.status} w-[64px] shrink-0 justify-center whitespace-nowrap`}>{statusLabel(a.status as ArticleStatus, lang)}</span>}
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2">
                    {a.is_featured && <span className="text-[12px] font-bold text-draft" title={t('주요 기사', 'Featured story')}>★</span>}
                    <Link href={`/articles/${a.id}`} className="line-clamp-2 text-[14.5px] font-medium hover:underline md:truncate">{a.title}</Link>
                    {a.thumbnail_url && <span className="shrink-0 text-muted" title={t('사진 있음', 'Has photo')}><ImageIcon /></span>}
                    {a.ai_notes && <span className="shrink-0 rounded bg-[#EEF0FF] px-1.5 py-0.5 text-[10.5px] font-bold leading-none text-[#3B4CCA]" title={t('AI로 만든 기사', 'Created with AI')}>AI</span>}
                    {a.status === 'published' && <span className="hidden shrink-0 text-[12px] tabular-nums text-muted md:inline">{t('조회', 'Views')} {a.view_count ?? 0}</span>}
                  </div>
                  <p className="mt-0.5 truncate text-[12px] text-muted md:hidden">
                    {[a.category?.name ?? t('섹션 없음', 'No section'), lang === 'en' ? `${a.byline?.trim() || a.author?.full_name || ''}` : bylineLabel(a.byline?.trim() || a.author?.full_name || ''), a.status === 'published' ? `${t('조회', 'Views')} ${a.view_count ?? 0}` : null, formatDateTime(a.status === 'published' ? a.published_at : a.updated_at, lang)].filter(Boolean).join(' · ')}
                  </p>
                  {a.status === 'rejected' && a.reject_reason && <p className="mt-0.5 truncate text-[12px] text-danger">{t('반려 사유', 'Rejection reason')}: {a.reject_reason}</p>}
                </div>
                <span className="hidden w-24 shrink-0 truncate text-[12.5px] text-muted md:block">{a.category?.name ?? t('섹션 없음', 'No section')}</span>
                <span className="hidden w-20 shrink-0 truncate text-[12.5px] text-muted md:block">{lang === 'en' ? (a.byline?.trim() || a.author?.full_name) : bylineLabel(a.byline?.trim() || a.author?.full_name)}</span>
                <time className="hidden w-[118px] shrink-0 text-right text-[12.5px] tabular-nums text-muted md:block">
                  {formatDateTime(a.status === 'published' ? a.published_at : a.updated_at, lang)}
                </time>
                <div className="flex w-full shrink-0 justify-end gap-4 text-[13px] md:w-[150px] md:gap-2.5 md:text-[12.5px] md:opacity-0 md:group-hover:opacity-100 md:group-focus-within:opacity-100">
                  <CopyLinkButton articleId={a.id} label={t('링크', 'Link')} className="whitespace-nowrap text-muted hover:text-ink" />
                  <Link href={`/articles/${a.id}/edit`} className="text-muted hover:text-ink">{t('수정', 'Edit')}</Link>
                  {(a.author_id === user.id || isEditorPlus) && (
                    <form action={setArchived.bind(null, a.id, a.status !== 'archived')}>
                      <PendingButton
                        pending="…"
                        confirm={a.status === 'archived' ? undefined : `${t(`“${a.title}” 기사를 보관할까요?\n삭제되지 않고 비공개로 남습니다.`, `Archive “${a.title}”?\nIt is kept, but hidden from the site.`)}${a.status === 'published' ? t('\n홈페이지에서는 바로 내려갑니다.', '\nIt will be taken down from the site immediately.') : ''}`}
                        className="whitespace-nowrap text-muted hover:text-ink"
                      >
                        {a.status === 'archived' ? t('꺼내기', 'Restore') : t('보관', 'Archive')}
                      </PendingButton>
                    </form>
                  )}
                  {(a.author_id === user.id || isEditorPlus) && (
                    <form action={deleteArticle.bind(null, a.id)}>
                      <PendingButton
                        pending="…"
                        confirm={`${t(`“${a.title}” 기사를 삭제할까요?`, `Delete “${a.title}”?`)}${a.status === 'published' ? t('\n홈페이지에서도 바로 내려가고, 함께 송고된 다른 매체 사본도 삭제됩니다.', '\nIt will be taken down from the site immediately, and copies sent to other outlets will be deleted too.') : ''}${t('\n삭제하면 되돌릴 수 없습니다.', '\nThis cannot be undone.')}`}
                        className="text-muted hover:text-danger"
                      >
                        {t('삭제', 'Delete')}
                      </PendingButton>
                    </form>
                  )}
                </div>
              </li>
            ))}
          </ul>
          </BulkReview>
        ) : (
          <p className="py-20 text-center text-[14px] text-muted">
            {q ? t(`‘${q}’에 해당하는 기사가 없습니다.`, `No stories match ‘${q}’.`) : status ? t(`${statusLabel(status, lang)} 상태의 기사가 없습니다.`, `No stories with status “${statusLabel(status, lang)}”.`) : t('아직 작성한 기사가 없습니다.', 'You have not written any stories yet.')}
          </p>
        )}
      </section>

      <div className="mt-4 flex flex-wrap items-center justify-between gap-3 text-[12.5px] text-muted">
        <div className="flex items-center gap-3">
          <span>{lang === 'en' ? 'Total ' : '총 '}<span className="tabular-nums">{(count ?? 0).toLocaleString(lang === 'en' ? 'en-US' : undefined)}</span>{lang === 'en' ? ((count ?? 0) === 1 ? ' story' : ' stories') : '건'}</span>
          <PageSizeSelect cookie={SIZE_COOKIE} value={PAGE_SIZE} href={href({ page: undefined })} />
        </div>
        {pages > 1 && (
          <nav className="flex flex-wrap justify-end gap-1" aria-label={t('페이지', 'Pagination')}>
            {pageList(page, pages).map((p, i) => p === 0 ? (
              <span key={`gap${i}`} className="grid h-8 place-items-center px-1" aria-hidden>…</span>
            ) : (
              <Link
                key={p}
                href={href({ page: p > 1 ? String(p) : undefined })}
                aria-current={p === page ? 'page' : undefined}
                className={`grid h-8 min-w-8 place-items-center rounded border px-2 tabular-nums ${p === page ? 'border-ink bg-ink text-white' : 'border-line bg-white hover:border-ink'}`}
              >
                {p}
              </Link>
            ))}
          </nav>
        )}
      </div>
    </div>
  )
}

// 쪽 번호: 처음 · 지금 앞뒤 2쪽 · 끝 (사이가 비면 0 = '…')
function pageList(cur: number, last: number) {
  const out: number[] = []
  for (let p = 1; p <= last; p++) {
    if (p === 1 || p === last || Math.abs(p - cur) <= 2) out.push(p)
    else if (out[out.length - 1] !== 0) out.push(0)
  }
  return out
}
