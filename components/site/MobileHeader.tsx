'use client'

import Link from 'next/link'
import LangSwitch from './LangSwitch'
import { usePathname, useRouter } from 'next/navigation'
import { useEffect, useState } from 'react'
import { childSections, dividerBefore, topSections, type SiteConfig } from '@/lib/sites'
import { siteText } from '@/lib/site-text'
import Logo from './Logo'
import SocialLinks from './SocialLinks'
import ViewModeToggle from './ViewModeToggle'
import { ChartTile, ClockTile, CloseIcon, CrownTile, MegaphoneTile, MenuIcon, PenTile, SearchIcon, UserIcon } from './icons'

type Props = { site: SiteConfig; current?: string }

export default function MobileHeader({ site, current }: Props) {
  const [open, setOpen] = useState(false)
  const tops = topSections(site)
  const pathname = usePathname()
  const router = useRouter()
  const mail = `mailto:${site.legal.email}`
  const t = siteText(site)

  useEffect(() => {
    setOpen(false)
    document
      .querySelector('[data-mobile-nav] [aria-current="page"]')
      ?.scrollIntoView({ inline: 'center', block: 'nearest' })
    const hash = window.location.hash.slice(1)
    if (hash) requestAnimationFrame(() => document.getElementById(hash)?.scrollIntoView())
  }, [pathname])

  // 홈 화면의 특정 블록(실시간·많이 본·주요 뉴스)으로 이동
  function jumpTo(id: string) {
    setOpen(false)
    if (pathname === '/') {
      history.replaceState(null, '', `/#${id}`)
      requestAnimationFrame(() => document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' }))
    } else {
      router.push(`/#${id}`)
    }
  }

  useEffect(() => {
    if (!open) return
    document.body.style.overflow = 'hidden'
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(false)
    window.addEventListener('keydown', onKey)
    return () => {
      document.body.style.overflow = ''
      window.removeEventListener('keydown', onKey)
    }
  }, [open])

  return (
    <div className="sticky top-0 z-40 bg-white lg:hidden">
      <div className="flex h-14 items-center justify-between border-b border-rule px-2">
        <button
          type="button"
          onClick={() => setOpen(true)}
          aria-label={t.openMenu}
          aria-expanded={open}
          className="grid h-11 w-11 place-items-center text-body"
        >
          <MenuIcon />
        </button>
        <Logo site={site} size="sm" />
        <div className="flex items-center">
          {(site.translate?.langs.length ?? 0) < 2 && <LangSwitch site={site} className="mr-1 text-[12px]" />}
          <Link prefetch={false} href="/search" aria-label={t.searchArticles} className="grid h-11 w-11 place-items-center text-body">
            <SearchIcon />
          </Link>
        </div>
      </div>

      {/* 언어가 둘 이상(영어·일본어·중국어)이면 좁은 머리줄에 못 들어가므로 따로 한 줄 */}
      {(site.translate?.langs.length ?? 0) >= 2 && (
        <div className="flex justify-end border-b border-rule bg-white px-3 py-1.5">
          <LangSwitch site={site} className="whitespace-nowrap text-[12.5px]" />
        </div>
      )}
      <nav className="bg-brand" aria-label={t.mainNav}>
        <ul data-mobile-nav className="no-scrollbar flex overflow-x-auto px-2">
          <li>
            <Link prefetch={false}
              href="/"
              aria-current={pathname === '/' ? 'page' : undefined}
              className={`relative block whitespace-nowrap px-3 py-3 text-[15px] ${pathname === '/' ? 'font-bold text-white' : 'text-white/75'}`}
            >
              {t.home}
              {pathname === '/' && <span className="absolute inset-x-3 bottom-0 h-[3px] bg-gold" />}
            </Link>
          </li>
          <li>
            <Link prefetch={false}
              href="/news"
              aria-current={pathname === '/news' ? 'page' : undefined}
              className={`relative block whitespace-nowrap px-3 py-3 text-[15px] ${pathname === '/news' ? 'font-bold text-white' : 'text-white/75'}`}
            >
              {t.allNews}
              {pathname === '/news' && <span className="absolute inset-x-3 bottom-0 h-[3px] bg-gold" />}
            </Link>
          </li>
          {tops.map((s, i) => {
            const active = current === s.slug || childSections(site, s.slug).some((k) => k.slug === current)
            return (
              <li key={s.slug} className={dividerBefore(tops, i) ? 'ml-1 border-l border-white/20 pl-1' : undefined}>
                <Link prefetch={false}
                  href={`/section/${s.slug}`}
                  aria-current={active ? 'page' : undefined}
                  className={`relative block whitespace-nowrap px-3 py-3 text-[15px] ${active ? 'font-bold text-white' : 'text-white/75'}`}
                >
                  {s.name}
                  {active && <span className="absolute inset-x-3 bottom-0 h-[3px] bg-gold" />}
                </Link>
              </li>
            )
          })}
        </ul>
      </nav>

      {open && (
        <div className="fixed inset-0 z-50" role="dialog" aria-modal="true" aria-label={t.fullMenu}>
          <button type="button" aria-label={t.closeMenu} onClick={() => setOpen(false)} className="drawer-fade absolute inset-0 bg-black/50" />
          <div
            className="drawer-in absolute inset-y-0 left-0 flex w-[82%] max-w-[360px] flex-col overflow-y-auto bg-[#EFF1F0]"
            onClick={(e) => (e.target as HTMLElement).closest('a') && setOpen(false)}
          >
            <div className="flex items-center justify-between bg-white py-3 pl-4 pr-2">
              <Logo site={site} size="sm" />
              <div className="flex items-center">
                {!site.hideLogin && <Link prefetch={false} href="/login" aria-label={t.login} className="grid h-11 w-11 place-items-center text-body"><UserIcon /></Link>}
                <button type="button" onClick={() => setOpen(false)} aria-label={t.closeMenu} className="grid h-11 w-11 place-items-center text-body">
                  <CloseIcon />
                </button>
              </div>
            </div>

            <form action="/search" className="flex bg-[#2F3431]">
              <label htmlFor="drawer-q" className="sr-only">{t.searchArticles}</label>
              <input
                id="drawer-q"
                name="q"
                placeholder={t.searchPlaceholder}
                className="min-w-0 flex-1 bg-transparent px-5 py-4 text-[16px] text-white outline-none placeholder:text-white/40"
              />
              <button type="submit" aria-label={t.search} className="grid w-14 place-items-center bg-[#262A27] text-white"><SearchIcon /></button>
            </form>

            {!!site.socials?.length && (
              <div className="flex items-center gap-3 border-b border-rule bg-white px-5 py-3">
                <span className="text-[13px] font-semibold text-sub">{site.socialsTitle || (site.lang === 'en' ? 'Follow us' : '공식 SNS')}</span>
                <SocialLinks items={site.socials} en={site.lang === 'en'} size="sm" />
              </div>
            )}

            <div className="border-b border-rule bg-white px-5 py-3"><ViewModeToggle en={site.lang === 'en'} /></div>

            <nav aria-label={t.allSections} className="bg-white px-5 pb-6 pt-4">
              <ul className="grid grid-cols-2 gap-x-4">
                <li>
                  <Link prefetch={false} href="/news" aria-current={pathname === '/news' ? 'page' : undefined} className={`block py-3 text-[18px] tracking-[-0.02em] ${pathname === '/news' ? 'font-bold text-brand' : 'text-body'}`}>
                    {t.allNews}
                  </Link>
                </li>
                {tops.map((s) => {
                  const kids = childSections(site, s.slug)
                  return (
                    // 2차 메뉴가 있는 섹션은 한 줄을 다 쓰고 아래에 작은 메뉴를 붙인다
                    <li key={s.slug} className={kids.length ? 'col-span-2 border-b border-rule pb-2' : ''}>
                      <Link prefetch={false}
                        href={`/section/${s.slug}`}
                        aria-current={current === s.slug ? 'page' : undefined}
                        className={`block py-3 text-[18px] tracking-[-0.02em] ${
                          current === s.slug ? 'font-bold text-brand' : s.specialty ? 'font-semibold text-brand' : 'text-body'
                        }`}
                      >
                        {s.name}
                      </Link>
                      {kids.length > 0 && (
                        <ul className="-mt-1 flex flex-wrap gap-x-3 gap-y-1.5 pb-1">
                          {kids.map((k) => (
                            <li key={k.slug}>
                              <Link prefetch={false}
                                href={`/section/${k.slug}`}
                                aria-current={current === k.slug ? 'page' : undefined}
                                className={`text-[14px] ${current === k.slug ? 'font-semibold text-brand' : 'text-sub'}`}
                              >
                                {k.name}
                              </Link>
                            </li>
                          ))}
                        </ul>
                      )}
                    </li>
                  )
                })}
              </ul>
            </nav>

            <ul className="mt-2 grid grid-cols-3 gap-px bg-[#E2E5E3]">
              {[
                { href: '/#realtime', label: t.realtime, icon: <ClockTile />, color: 'text-brand' },
                { href: '/#popular', label: t.popular, icon: <ChartTile />, color: 'text-[#3AA79B]' },
                { href: '/#major', label: t.major, icon: <CrownTile />, color: 'text-gold' },
                { href: `${mail}?subject=${encodeURIComponent(t.tipSubject)}`, label: t.tip, icon: <PenTile />, color: 'text-[#7B5EA7]' },
                { href: site.outletId ? '/inquiry/ads' : `${mail}?subject=${encodeURIComponent(t.adsSubject)}`, label: t.ads, icon: <MegaphoneTile />, color: 'text-[#3C423E]' },
              ].map((t) => (
                <li key={t.label} className="bg-white">
                  {t.href.startsWith('/#') ? (
                    <button type="button" onClick={() => jumpTo(t.href.slice(2))} className="flex w-full flex-col items-center gap-2 py-5 text-[14.5px] text-body active:bg-soft">
                      <span className={t.color}>{t.icon}</span>
                      {t.label}
                    </button>
                  ) : (
                    <a href={t.href} className="flex flex-col items-center gap-2 py-5 text-[14.5px] text-body active:bg-soft">
                      <span className={t.color}>{t.icon}</span>
                      {t.label}
                    </a>
                  )}
                </li>
              ))}
            </ul>

            <div className="mt-auto px-5 pb-8 pt-8 text-center">
              <p className="text-[13px] text-sub">{site.slogan}</p>
              <p className="mt-1 text-[12px] text-[#8A918C]">© {new Date().getFullYear()} {site.name}</p>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
