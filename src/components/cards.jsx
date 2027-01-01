import { Link } from 'react-router-dom'
import { useSite } from '../lib/site'
import { ArrowRight, CalendarDays, MapPin, Users } from './icons'
import { Img, Reveal, SmartLink, Socials } from './ui'

export const fmtDate = (d, lang) => d ? new Date(`${d}T00:00:00`).toLocaleDateString({ en: 'en-GB', fr: 'fr-FR', ar: 'ar-MA' }[lang], { day: 'numeric', month: 'long', year: 'numeric' }) : ''
export const dateRange = (a, b, lang) => [fmtDate(a, lang), b && b !== a ? fmtDate(b, lang) : ''].filter(Boolean).join(' – ')
export const Badge = ({ children, soft }) => <span className={`inline-block rounded-full px-3 py-1 text-[11px] font-bold ${soft ? 'border border-gold/40 bg-black/70 text-gold-light' : 'bg-gold text-ink'}`}>{children}</span>

export function Grid({ children, cols = 3 }) {
  const c = { 2: 'md:grid-cols-2', 3: 'sm:grid-cols-2 lg:grid-cols-3', 4: 'sm:grid-cols-2 lg:grid-cols-4' }[cols]
  return <div className={`grid gap-6 ${c}`}>{children.map((el, i) => <Reveal key={el.key} delay={(i % cols) * 90} className="h-full">{el}</Reveal>)}</div>
}

export function BranchCard({ item }) {
  const { tr, t } = useSite()
  return (
    <Link to={`/branches/${item.id}`} className="card card-hover group relative block">
      <Img src={item.cover_url} alt={tr(item.name)} className="h-96 w-full transition duration-700 group-hover:scale-105" />
      <div className="absolute inset-0 bg-gradient-to-t from-black via-black/60 to-transparent" />
      <div className="absolute inset-x-0 bottom-0 p-7">
        <p className="eyebrow flex items-center gap-2"><MapPin size={14} />{tr(item.city)}</p>
        <h3 className="h-display mt-2 text-3xl">{tr(item.name)}</h3>
        <p className="mt-2 text-sm text-white/70">{tr(item.tagline)}</p>
        <p className="mt-4 inline-flex items-center gap-2 text-sm font-semibold text-gold">{t('discover')} <ArrowRight size={16} className="rtl:rotate-180" /></p>
      </div>
    </Link>
  )
}

export function PersonCard({ item, large }) {
  const { tr } = useSite()
  return (
    <article className={`card card-hover h-full ${large ? 'md:flex' : ''}`}>
      <Img src={item.photo_url} alt={item.name} className={large ? 'h-96 w-full md:h-auto md:min-h-80 md:w-2/5' : 'aspect-[4/5] w-full'} />
      <div className="flex-1 p-6">
        <h3 className="h-display text-2xl">{item.name}</h3>
        <p className="eyebrow mt-2 !tracking-[0.2em]">{tr(item.role)}</p>
        <p className="mt-4 whitespace-pre-line text-sm leading-relaxed text-white/60">{tr(item.bio)}</p>
        <div className="mt-5"><Socials item={item} /></div>
      </div>
    </article>
  )
}

export function PartnerCard({ item }) {
  const { tr, t } = useSite()
  return (
    <article className="card card-hover flex h-full flex-col items-center p-6 text-center">
      {item.photo_url && <Img src={item.photo_url} alt="" className="-mx-6 -mt-6 mb-5 h-36 w-[calc(100%+3rem)] max-w-none" />}
      {item.logo_url ? <div className="flex h-28 w-full items-center justify-center rounded-xl bg-white p-4"><Img contain src={item.logo_url} alt={item.name} className="max-h-full max-w-full" /></div> : <h3 className="h-display py-6 text-2xl">{item.name}</h3>}
      {item.logo_url && <h3 className="h-display mt-4 text-lg">{item.name}</h3>}
      <p className="mt-2 flex-1 text-sm text-white/55">{tr(item.description)}</p>
      <div className="mt-4 flex flex-col items-center gap-3">
        <Socials item={{ website: item.website, instagram: item.instagram, facebook: item.facebook }} />
        <SmartLink to={item.website} className="text-xs font-semibold text-gold">{t('website')}</SmartLink>
      </div>
    </article>
  )
}

export function TournamentCard({ item }) {
  const { tr, t, lang, preview } = useSite()
  return (
    <Link to={`/tournaments/${item.id}`} className="card card-hover flex h-full flex-col">
      <div className="relative">
        <Img src={item.poster_url} alt={tr(item.title)} className="h-64 w-full" />
        <div className="absolute start-3 top-3 flex gap-2"><Badge>{t(item.phase)}</Badge>{preview && item.status === 'draft' && <Badge soft>DRAFT</Badge>}</div>
      </div>
      <div className="flex-1 p-6">
        <h3 className="h-display text-xl">{tr(item.title)}</h3>
        <div className="mt-3 space-y-1.5 text-sm text-white/55">
          {item.start_date && <p className="flex items-center gap-2"><CalendarDays size={15} className="text-gold" />{dateRange(item.start_date, item.end_date, lang)}</p>}
          {tr(item.location) && <p className="flex items-center gap-2"><MapPin size={15} className="text-gold" />{tr(item.location)}</p>}
          {item.participants != null && <p className="flex items-center gap-2"><Users size={15} className="text-gold" />{item.participants} {t('participants')}</p>}
        </div>
      </div>
    </Link>
  )
}

export function ProgramCard({ item, table }) {
  const { tr, t, lang, preview } = useSite()
  return (
    <Link to={`/${table}/${item.id}`} className="card card-hover flex h-full flex-col">
      <div className="relative">
        <Img src={item.cover_url} alt={tr(item.title)} className="h-48 w-full" />
        <div className="absolute start-3 top-3 flex flex-wrap gap-2">
          <Badge soft={item.status !== 'published'}>{preview && item.status === 'draft' ? 'DRAFT' : item.status === 'published' ? t('confirmed') : t('announcement')}</Badge>
        </div>
      </div>
      <div className="flex flex-1 flex-col p-6">
        <h3 className="h-display text-xl">{tr(item.title)}</h3>
        <p className="mt-3 line-clamp-3 flex-1 text-sm text-white/55">{tr(item.description)}</p>
        <dl className="mt-4 space-y-1 border-t border-line pt-4 text-xs text-white/55">
          <div className="flex justify-between gap-3"><dt>{t(item.status === 'published' ? 'date' : 'planned')}</dt><dd className="text-white/85">{fmtDate(item.planned_date, lang) || t('tbd')}</dd></div>
          <div className="flex justify-between gap-3"><dt>{t('location')}</dt><dd className="text-white/85">{tr(item.location) || t('tbd')}</dd></div>
          <div className="flex justify-between gap-3"><dt>{t('registration')}</dt><dd className="text-gold-light">{t(item.registration_status)}</dd></div>
        </dl>
      </div>
    </Link>
  )
}

export function FacilityCard({ item }) {
  const { tr } = useSite()
  return (
    <article className="card card-hover group relative h-full">
      <Img src={item.image_url} alt={tr(item.title)} className="h-72 w-full transition duration-700 group-hover:scale-105" />
      <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black via-black/80 to-transparent p-6 pt-16">
        <h3 className="h-display text-xl">{tr(item.title)}</h3>
        {tr(item.description) && <p className="mt-1 text-sm text-white/60">{tr(item.description)}</p>}
      </div>
    </article>
  )
}
