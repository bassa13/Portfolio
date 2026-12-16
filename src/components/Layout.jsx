import { useEffect, useState } from 'react'
import { Link, NavLink, Outlet, useLocation } from 'react-router-dom'
import { LANGS, PAGE_KEYS, pagePath } from '../lib/i18n'
import { useRows, useSite } from '../lib/site'
import { Menu, X } from './icons'
import { Socials } from './ui'
import PartnerBanner from './PartnerBanner'

function Brand() {
  const { settings } = useSite()
  const name = settings.siteName || 'JUBY CLUB'
  return (
    <Link to="/" className="flex shrink-0 items-center gap-2 sm:gap-3">
      {settings.logo ? <img src={settings.logo} alt={name} className="h-11 w-auto" />
        : <><img src="/favicon.svg" alt="" className="h-10 w-10" /><span className="font-display text-sm font-semibold tracking-[0.1em] text-white sm:text-xl sm:tracking-[0.2em]">{name}</span></>}
    </Link>
  )
}

function Lang() {
  const { lang, setLang } = useSite()
  return (
    <div className="flex rounded-full border border-line p-0.5 text-xs" dir="ltr">
      {LANGS.map(([k, label]) => (
        <button key={k} onClick={() => setLang(k)} aria-pressed={lang === k}
          className={`rounded-full px-2.5 py-1 font-semibold ${lang === k ? 'bg-gold text-ink' : 'text-white/60 hover:text-white'}`}>{label}</button>
      ))}
    </div>
  )
}

export default function Layout() {
  const { t, tr, settings, preview, docs, error } = useSite()
  const social = useRows('social_links')
  const [open, setOpen] = useState(false)
  const [scrolled, setScrolled] = useState(false)
  const { pathname } = useLocation()
  useEffect(() => setOpen(false), [pathname])
  useEffect(() => {
    const on = () => setScrolled(window.scrollY > 30)
    on(); window.addEventListener('scroll', on, { passive: true })
    return () => window.removeEventListener('scroll', on)
  }, [])
  const visible = PAGE_KEYS.filter((k) => !settings.pages?.[k]?.hidden)
  const contact = settings.contact || {}
  const company = settings.company || {}
  const link = ({ isActive }) => `whitespace-nowrap py-2 transition hover:text-gold-light ${isActive ? 'text-gold' : 'text-white/75'}`

  return (
    <div className="flex min-h-screen flex-col">
      {preview && (
        <div className="fixed bottom-4 start-4 z-50 flex items-center gap-3 rounded-full bg-gold px-4 py-2 text-xs font-bold text-ink shadow-xl">
          PREVIEW (drafts) <Link to="?preview=0" reloadDocument className="underline">Exit</Link>
        </div>
      )}
      <header className={`fixed inset-x-0 top-0 z-40 border-b transition ${scrolled || open ? 'border-line bg-ink/95 backdrop-blur' : 'border-transparent bg-gradient-to-b from-black/80 to-transparent'}`}>
        <div className="mx-auto flex h-20 max-w-[96rem] items-center justify-between gap-4 px-5">
          <Brand />
          <nav className="hidden gap-5 text-[13px] font-medium 2xl:flex">
            {visible.map((k) => <NavLink key={k} to={pagePath(k)} end={k === 'home'} className={link}>{t(`nav_${k}`)}</NavLink>)}
          </nav>
          <nav className="hidden gap-6 text-[13px] font-medium xl:flex 2xl:hidden">
            {visible.filter((k) => ['about', 'branches', 'tournaments', 'programs', 'facilities', 'contact'].includes(k)).map((k) => <NavLink key={k} to={pagePath(k)} className={link}>{t(`nav_${k}`)}</NavLink>)}
          </nav>
          <div className="flex items-center gap-3">
            <Lang />
            <button className="p-2 text-white 2xl:hidden" onClick={() => setOpen(!open)} aria-expanded={open} aria-label="Menu">{open ? <X /> : <Menu />}</button>
          </div>
        </div>
        {open && (
          <nav className="wrap grid max-h-[75vh] gap-1 overflow-y-auto pb-6 sm:grid-cols-2 2xl:hidden">
            {visible.map((k) => <NavLink key={k} to={pagePath(k)} end={k === 'home'} className={link}>{t(`nav_${k}`)}</NavLink>)}
          </nav>
        )}
      </header>

      <main className="flex-1">
        {error ? <p className="wrap py-40 text-center text-red-300">{t('load_error')}</p>
          : docs ? <Outlet /> : <p className="py-40 text-center text-white/40">{t('loading')}</p>}
      </main>

      {docs && <PartnerBanner />}

      <footer className="border-t border-line bg-black">
        <div className="wrap grid gap-10 py-16 md:grid-cols-2 lg:grid-cols-4">
          <div className="space-y-4">
            <Brand />
            <p className="text-sm leading-relaxed text-white/55">{tr(settings.footerText) || tr(settings.seo?.description)}</p>
            <Socials links={social.rows} />
          </div>
          <div>
            <p className="eyebrow mb-4">{t('explore')}</p>
            <ul className="grid grid-cols-2 gap-2 text-sm text-white/60 lg:grid-cols-1">
              {visible.slice(1).map((k) => <li key={k}><Link className="hover:text-gold" to={pagePath(k)}>{t(`nav_${k}`)}</Link></li>)}
            </ul>
          </div>
          <div className="space-y-2 text-sm text-white/60">
            <p className="eyebrow mb-4">{t('nav_contact')}</p>
            {contact.phone && <p><a href={`tel:${contact.phone}`} dir="ltr">{contact.phone}</a></p>}
            {contact.email && <p><a href={`mailto:${contact.email}`}>{contact.email}</a></p>}
            <p><Link className="text-gold hover:underline" to="/contact">{t('nav_contact')} →</Link></p>
          </div>
          <div className="space-y-2 text-sm text-white/60">
            <p className="eyebrow mb-4">{t('company')}</p>
            {company.address && <p>{tr(company.address)}</p>}
            {company.rc && <p>{t('rc')}: <bdi>{tr(company.rc)}</bdi></p>}
            {company.ice && <p>{t('ice')}: <bdi>{company.ice}</bdi></p>}
            {company.legal && <p>{tr(company.legal)}</p>}
          </div>
        </div>
        <div className="border-t border-line py-5 text-center text-xs text-white/40">© {new Date().getFullYear()} {settings.siteName || 'JUBY CLUB'}. {t('rights')}</div>
      </footer>
    </div>
  )
}
