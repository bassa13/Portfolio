import { useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { useRows, useSeo, useSite } from '../lib/site'
import Bracket from '../components/Bracket'
import { Badge, BranchCard, dateRange, FacilityCard, fmtDate, Grid, PartnerCard, PersonCard, ProgramCard, TournamentCard } from '../components/cards'
import Sections, { CompanyInfo } from '../components/sections'
import { Gallery, Heading, Img, MapEmbed, SmartLink, Socials, State } from '../components/ui'

function PageHeader({ page, title, eyebrow, image }) {
  const { settings, tr, t } = useSite()
  const p = settings.pages?.[page] || {}
  const bg = image || p.image
  return (
    <header className="felt relative overflow-hidden border-b border-line pb-16 pt-40">
      {bg && <Img src={bg} className="absolute inset-0 h-full w-full opacity-35" />}
      <div className="wrap relative">
        <p className="eyebrow">{eyebrow || settings.siteName || 'JUBY CLUB'}</p>
        <h1 className="h-display mt-4 text-4xl sm:text-6xl">{title || tr(p.title) || t(`nav_${page}`)}</h1>
        {!title && tr(p.subtitle) && <p className="mt-5 max-w-2xl text-white/65">{tr(p.subtitle)}</p>}
      </div>
    </header>
  )
}

export function Home() {
  const { docs } = useSite()
  useSeo('home')
  return <Sections doc={docs.homepage} />
}

export function About() {
  const { docs } = useSite()
  useSeo('about')
  return <><PageHeader page="about" /><Sections doc={docs.about} /></>
}

function ListPage({ page, table, card: Card, cols, children }) {
  useSeo(page)
  const state = useRows(table)
  return (
    <>
      <PageHeader page={page} />
      <section className="wrap py-20">
        <State {...state} />
        {state.rows.length > 0 && <Grid cols={cols}>{state.rows.map((r) => <Card key={r.id} item={r} table={table} large={page === 'founders'} />)}</Grid>}
      </section>
      {children}
    </>
  )
}

export const Branches = () => <ListPage page="branches" table="branches" card={BranchCard} cols={2} />
export const Founders = () => <ListPage page="founders" table="founders" card={PersonCard} cols={2} />
export const Team = () => <ListPage page="team" table="team_members" card={PersonCard} cols={4} />
export const Partners = () => <ListPage page="partners" table="partners" card={PartnerCard} cols={4} />
export const Events = () => <ListPage page="events" table="events" card={ProgramCard} cols={3} />
export const Programs = () => <ListPage page="programs" table="programs" card={ProgramCard} cols={4} />

export function Tournaments() {
  useSeo('tournaments')
  const { t } = useSite()
  const state = useRows('tournaments')
  const [phase, setPhase] = useState('all')
  const rows = state.rows.filter((r) => phase === 'all' || r.phase === phase).sort((a, b) => a.position - b.position || (b.start_date || '').localeCompare(a.start_date || ''))
  return (
    <>
      <PageHeader page="tournaments" />
      <section className="wrap py-16">
        <div className="mb-10 flex flex-wrap gap-2">
          {['all', 'past', 'current', 'upcoming'].map((p) => (
            <button key={p} onClick={() => setPhase(p)} aria-pressed={phase === p} className={phase === p ? 'btn-gold' : 'btn-line'}>{p === 'all' ? t('view_all') : t(p)}</button>
          ))}
        </div>
        <State loading={state.loading} error={state.error} rows={rows} />
        {rows.length > 0 && <Grid key={phase}>{rows.map((r) => <TournamentCard key={r.id} item={r} />)}</Grid>}
      </section>
    </>
  )
}

export function Facilities() {
  useSeo('facilities')
  const { t, tr } = useSite()
  const fac = useRows('facilities')
  const gal = useRows('gallery_items')
  const images = gal.rows.filter((g) => g.image_url)
  return (
    <>
      <PageHeader page="facilities" />
      <section className="wrap py-20">
        <State {...fac} />
        {fac.rows.length > 0 && <Grid cols={4}>{fac.rows.map((r) => <FacilityCard key={r.id} item={r} />)}</Grid>}
      </section>
      {images.length > 0 && <section className="wrap pb-24"><Heading title={t('gallery')} /><Gallery images={images.map((i) => i.image_url)} captions={images.map((i) => tr(i.caption))} /></section>}
    </>
  )
}

function useOne(table) {
  const { id } = useParams()
  const state = useRows(table)
  return { ...state, item: state.rows.find((r) => r.id === id) }
}
const Missing = ({ state }) => <div className="wrap py-40">{state.loading ? <State loading /> : <NotFound />}</div>
const Facts = ({ rows }) => (
  <dl className="card h-fit divide-y divide-line">
    {rows.filter((r) => r[1] !== null && r[1] !== undefined && r[1] !== '').map(([k, v]) => <div key={k} className="p-5"><dt className="eyebrow !tracking-[0.2em]">{k}</dt><dd className="mt-1.5 whitespace-pre-line text-white">{v}</dd></div>)}
  </dl>
)
const Block = ({ title, text }) => text ? <div><h2 className="h-display mb-3 text-2xl">{title}</h2><p className="whitespace-pre-line leading-relaxed text-white/65">{text}</p></div> : null

export function BranchDetail() {
  const state = useOne('branches')
  const { tr, t } = useSite()
  const b = state.item
  const team = useRows('team_members')
  const gallery = useRows('gallery_items')
  const tournaments = useRows('tournaments')
  useSeo('branches', tr(b?.name), tr(b?.tagline), b?.cover_url)
  if (!b) return <Missing state={state} />
  const images = [...(b.gallery || []), ...gallery.rows.filter((g) => g.branch_id === b.id && g.image_url).map((g) => g.image_url)]
  const members = team.rows.filter((m) => m.branch_id === b.id)
  const events = tournaments.rows.filter((m) => m.branch_id === b.id)
  return (
    <>
      <PageHeader page="branches" title={tr(b.name)} eyebrow={tr(b.city)} image={b.cover_url} />
      <section className="wrap grid gap-10 py-16 lg:grid-cols-[1fr_22rem]">
        <div className="space-y-10">
          <Block title={tr(b.tagline)} text={tr(b.description)} />
          <Block title={t('facilities')} text={tr(b.facilities)} />
          <Block title={t('services')} text={tr(b.services)} />
          <MapEmbed query={b.map_query} title={tr(b.name)} />
        </div>
        <div className="space-y-5">
          <Facts rows={[[t('address'), tr(b.address)], [t('tables'), b.table_count], [t('hours'), tr(b.hours)],
            [t('phone'), b.phone && <a href={`tel:${b.phone}`} dir="ltr">{b.phone}</a>], [t('email'), b.email && <a href={`mailto:${b.email}`}>{b.email}</a>]]} />
          <Socials item={b} />
        </div>
      </section>
      {images.length > 0 && <section className="wrap pb-16"><Heading title={t('gallery')} /><Gallery images={images} /></section>}
      {events.length > 0 && <section className="wrap pb-16"><Heading title={t('nav_tournaments')} /><Grid>{events.map((m) => <TournamentCard key={m.id} item={m} />)}</Grid></section>}
      {members.length > 0 && <section className="wrap pb-24"><Heading title={t('team_of')} /><Grid cols={4}>{members.map((m) => <PersonCard key={m.id} item={m} />)}</Grid></section>}
    </>
  )
}

export function TournamentDetail() {
  const state = useOne('tournaments')
  const branches = useRows('branches')
  const { tr, t, lang } = useSite()
  const x = state.item
  useSeo('tournaments', tr(x?.title), tr(x?.description), x?.poster_url)
  if (!x) return <Missing state={state} />
  return (
    <>
      <PageHeader page="tournaments" title={tr(x.title)} eyebrow={t(x.phase)} />
      <section className="wrap grid gap-10 py-16 lg:grid-cols-[1fr_22rem]">
        <div className="space-y-10">
          {x.poster_url && <Img contain src={x.poster_url} alt={tr(x.title)} className="max-h-[40rem] w-full" />}
          <Block title={t('details')} text={tr(x.description)} />
          <Block title={t('winners')} text={tr(x.winners)} />
          <Block title={t('results')} text={tr(x.results)} />
          <SmartLink to={x.source_url} className="btn-line">{t('source')}</SmartLink>
          {x.gallery?.length > 0 && <Gallery images={x.gallery} />}
        </div>
        <Facts rows={[[t('date'), dateRange(x.start_date, x.end_date, lang)], [t('location'), tr(x.location)],
          [t('branch'), tr(branches.rows.find((b) => b.id === x.branch_id)?.name)], [t('participants'), x.participants], [t('category'), tr(x.category)]]} />
      </section>
      <Bracket data={x.bracket} />
    </>
  )
}

export function ProgramDetail({ table }) {
  const state = useOne(table)
  const branches = useRows('branches')
  const { tr, t, lang } = useSite()
  const x = state.item
  useSeo(table, tr(x?.title), tr(x?.description), x?.cover_url)
  if (!x) return <Missing state={state} />
  const confirmed = x.status === 'published'
  return (
    <>
      <PageHeader page={table} title={tr(x.title)} image={x.cover_url} />
      <section className="wrap grid gap-10 py-16 lg:grid-cols-[1fr_22rem]">
        <div className="space-y-8">
          <Badge soft={!confirmed}>{confirmed ? t('confirmed') : t('announcement')}</Badge>
          <p className="whitespace-pre-line text-lg leading-relaxed text-white/75">{tr(x.description)}</p>
          <p className="whitespace-pre-line leading-relaxed text-white/60">{tr(x.details)}</p>
          {confirmed && x.registration_status === 'open' && <SmartLink to={x.registration_url} className="btn-gold">{t('register')}</SmartLink>}
          {x.gallery?.length > 0 && <Gallery images={x.gallery} />}
        </div>
        <Facts rows={[[t(confirmed ? 'date' : 'planned'), fmtDate(x.planned_date, lang) || t('tbd')], [t('location'), tr(x.location) || t('tbd')],
          [t('branch'), tr(branches.rows.find((b) => b.id === x.branch_id)?.name)], [t('registration'), t(x.registration_status)]]} />
      </section>
    </>
  )
}

export function Contact() {
  useSeo('contact')
  const { t, tr, settings } = useSite()
  const branches = useRows('branches')
  const social = useRows('social_links')
  const [status, setStatus] = useState('idle')
  const c = settings.contact || {}
  async function submit(e) {
    e.preventDefault()
    const form = e.currentTarget
    setStatus('sending')
    try {
      const res = await fetch('/api/contact', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(Object.fromEntries(new FormData(form))) })
      if (!res.ok) throw new Error()
      form.reset(); setStatus('sent')
    } catch { setStatus('error') }
  }
  return (
    <>
      <PageHeader page="contact" />
      <section className="wrap grid gap-12 py-20 lg:grid-cols-2">
        <form onSubmit={submit} className="card space-y-4 p-7">
          <input className="input" name="name" required maxLength={100} placeholder={t('name')} aria-label={t('name')} />
          <input className="input" name="email" type="email" maxLength={200} placeholder={t('email')} aria-label={t('email')} />
          <input className="input" name="phone" maxLength={40} placeholder={t('phone')} aria-label={t('phone')} />
          <textarea className="input min-h-36" name="message" required maxLength={3000} placeholder={t('message')} aria-label={t('message')} />
          <input name="company" tabIndex={-1} autoComplete="off" className="hidden" aria-hidden="true" />
          <button className="btn-gold w-full" disabled={status === 'sending'}>{t('send')}</button>
          <p aria-live="polite" className={status === 'error' ? 'text-red-300' : 'text-gold-light'}>{status === 'sent' ? t('sent') : status === 'error' ? t('send_error') : ''}</p>
        </form>
        <div className="space-y-6">
          {c.phone && <p>{t('phone')}: <a className="text-gold" href={`tel:${c.phone}`} dir="ltr">{c.phone}</a></p>}
          {c.email && <p>{t('email')}: <a className="text-gold" href={`mailto:${c.email}`}>{c.email}</a></p>}
          <Socials item={{ whatsapp: c.whatsapp }} />
          <Socials links={social.rows} />
          {branches.rows.map((b) => (
            <div key={b.id} className="card p-6">
              <Link to={`/branches/${b.id}`} className="h-display text-2xl hover:text-gold">{tr(b.name)}</Link>
              <p className="mt-2 text-sm text-white/60">{tr(b.address) || tr(b.city)}</p>
              {b.phone && <p className="text-sm text-gold-light" dir="ltr">{b.phone}</p>}
              <div className="mt-4"><MapEmbed query={b.map_query} title={tr(b.name)} /></div>
            </div>
          ))}
        </div>
      </section>
      <section className="wrap pb-24"><Heading title={t('company')} center /><CompanyInfo /></section>
    </>
  )
}

export function NotFound() {
  const { t } = useSite()
  return <div className="py-40 text-center"><h1 className="h-display text-4xl">{t('not_found')}</h1><Link to="/" className="btn-gold mt-8">{t('nav_home')}</Link></div>
}
