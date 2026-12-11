import AdArea from '@/components/site/AdArea'
import Link from 'next/link'
import { notFound, redirect } from 'next/navigation'
import type { Metadata } from 'next'
import { currentSite, getSectionData, SECTION_PAGE_SIZE } from '@/lib/public-data'
import { childSections, findSection, siteIcon } from '@/lib/sites'
import SiteFrame from '@/components/site/SiteFrame'
import MostViewed from '@/components/site/MostViewed'
import ArticleRow from '@/components/site/ArticleRow'
import { siteText } from '@/lib/site-text'

type Props = { params: Promise<{ slug: string }>; searchParams: Promise<{ page?: string }> }

export async function generateMetadata(props: Props): Promise<Metadata> {
  const params = await props.params
  const site = await currentSite()
  const t = siteText(site)
  const section = findSection(site, params.slug)
  return {
    title: section ? `${section.name} | ${site.name}` : site.name,
    description: section?.description ?? site.description,
    icons: { icon: siteIcon(site) },
    ...(site.indexable ? { robots: { index: true, follow: true } } : {}),
  }
}

export default async function SectionPage(props: Props) {
  const searchParams = await props.searchParams
  const params = await props.params
  const site = await currentSite()
  const t = siteText(site)
  const section = findSection(site, params.slug)
  if (!section) notFound()
  // 메뉴의 "포토뉴스"(slug photo)는 사진 카드로 보여 주는 포토뉴스 모아보기 화면으로 보낸다 (홈 포토뉴스 띠의 더보기와 같은 화면)
  if (section.slug === 'photo') redirect(Number(searchParams.page) > 1 ? `/news/photo?page=${Number(searchParams.page)}` : '/news/photo')

  const page = Math.max(1, Number(searchParams.page) || 1)
  const { articles, total, mostViewed } = await getSectionData(site, section.slug, page)
  const pages = Math.max(1, Math.ceil(total / SECTION_PAGE_SIZE))
  // 2차 메뉴: 상위 섹션이면 자기 아래 메뉴, 2차 메뉴면 같은 상위의 메뉴들
  const parent = section.parent ? findSection(site, section.parent) : undefined
  const head = parent ?? section
  const subs = childSections(site, head.slug)

  return (
    <SiteFrame site={site} current={section.slug}>
      <div className="border-b border-rule bg-soft">
        <div className="mx-auto max-w-[1200px] px-4 py-6 lg:py-8">
          <nav className="text-[12px] text-sub" aria-label={t.breadcrumb}>
            <Link prefetch={false} href="/" className="hover:text-brand">{t.home}</Link>
            {parent && (
              <>
                <span className="mx-1.5">›</span>
                <Link prefetch={false} href={`/section/${parent.slug}`} className="hover:text-brand">{parent.name}</Link>
              </>
            )}
            <span className="mx-1.5">›</span>
            <span>{section.name}</span>
          </nav>
          <h1 className="mt-1.5 text-[24px] font-extrabold tracking-[-0.03em] text-brand lg:text-[28px]">{section.name}</h1>
          {section.description && <p className="mt-1 text-[14px] text-sub">{section.description}</p>}
          {subs.length > 0 && (
            <nav aria-label={t.subMenu(head.name)} className="no-scrollbar -mx-4 mt-4 overflow-x-auto px-4">
              <ul className="flex gap-2">
                {[{ slug: head.slug, name: t.all }, ...subs].map((k) => {
                  const on = k.slug === section.slug
                  return (
                    <li key={k.slug}>
                      <Link prefetch={false}
                        href={`/section/${k.slug}`}
                        aria-current={on ? 'page' : undefined}
                        className={`block whitespace-nowrap rounded-full border px-3.5 py-1.5 text-[13.5px] ${on ? 'border-brand bg-brand font-semibold text-white' : 'border-rule bg-white text-body hover:border-brand hover:text-brand'}`}
                      >
                        {k.name}
                      </Link>
                    </li>
                  )
                })}
              </ul>
            </nav>
          )}
        </div>
      </div>

      <div className="mx-auto grid grid-cols-1 max-w-[1200px] gap-10 px-4 py-8 lg:grid-cols-[minmax(0,1fr)_300px]">
        <div>
          <p className="mb-4 border-b-2 border-brand pb-2 text-[13px] text-sub">
            {t.total(total)}
          </p>
          {articles.length ? (
            <ul className="divide-y divide-rule">
              {articles.map((a) => <ArticleRow key={a.id} article={a} lang={site.lang} tz={site.timeZone} />)}
            </ul>
          ) : (
            <p className="py-20 text-center text-[15px] text-sub">{t.noArticles}</p>
          )}

          {pages > 1 && (
            // 페이지가 많아도 휴대폰 화면 밖으로 밀려 나가지 않게: 지금 페이지 앞뒤 10개만 보이고, 넘치면 줄바꿈한다
            <nav className="mt-8 flex flex-wrap justify-center gap-1" aria-label={t.pages}>
              {page > 1 && <Link prefetch={false} href={`/section/${section.slug}${page > 2 ? `?page=${page - 1}` : ''}`} className="grid h-9 place-items-center border border-rule px-3 text-[14px] text-sub hover:border-brand hover:text-brand">{t.prev}</Link>}
              {Array.from({ length: Math.min(10, pages) }, (_, i) => Math.max(1, Math.min(page - 4, pages - 9)) + i).map((p) => (
                <Link prefetch={false}
                  key={p}
                  href={`/section/${section.slug}${p > 1 ? `?page=${p}` : ''}`}
                  aria-current={p === page ? 'page' : undefined}
                  className={`grid h-9 min-w-9 place-items-center border px-2 text-[14px] tabular-nums ${
                    p === page ? 'border-brand bg-brand font-semibold text-white' : 'border-rule text-sub hover:border-brand hover:text-brand'
                  }`}
                >
                  {p}
                </Link>
              ))}
              {page < pages && <Link prefetch={false} href={`/section/${section.slug}?page=${page + 1}`} className="grid h-9 place-items-center border border-rule px-3 text-[14px] text-sub hover:border-brand hover:text-brand">{t.next}</Link>}
            </nav>
          )}
        </div>

        <aside className="space-y-10">
          <MostViewed items={mostViewed} lang={site.lang} />
          <AdArea site={site} slot="sidebar" className="mx-auto max-w-[300px]" />
        </aside>
      </div>
    </SiteFrame>
  )
}
