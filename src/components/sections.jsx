import { useRows, useSite } from '../lib/site'
import { pagePath } from '../lib/i18n'
import { BranchCard, FacilityCard, Grid, PartnerCard, PersonCard, ProgramCard, TournamentCard } from './cards'
import { Gallery, Heading, Img, MapEmbed, Reveal, SmartLink, State } from './ui'

const Buttons = ({ list, center }) => {
  const { tr } = useSite()
  if (!list?.length) return null
  return <div className={`mt-9 flex flex-wrap gap-3 ${center ? 'justify-center' : ''}`}>{list.map((b, i) => <SmartLink key={i} to={b.url} className={i ? 'btn-line' : 'btn-gold'}>{tr(b.label)}</SmartLink>)}</div>
}
const Text = ({ children, className = '' }) => children ? <p className={`whitespace-pre-line leading-relaxed text-white/65 ${className}`}>{children}</p> : null

function Hero({ data }) {
  const { tr } = useSite()
  return (
    <section className="felt relative flex min-h-screen items-center justify-center overflow-hidden text-center">
      {data.image && <img src={data.image} alt="" fetchPriority="high" className="hero-zoom absolute inset-0 h-full w-full object-cover" />}
      <div className="absolute inset-0 bg-gradient-to-b from-black/70 via-black/45 to-ink" />
      <div className="wrap relative py-32">
        <Reveal>
          <p className="eyebrow">{tr(data.eyebrow)}</p>
          <h1 className="h-display mt-6 text-4xl font-bold tracking-[0.06em] sm:text-7xl lg:text-8xl">{tr(data.title)}</h1>
          <div className="mx-auto mt-7 h-px w-40 bg-gradient-to-r from-transparent via-gold to-transparent" />
          <Text className="mx-auto mt-7 max-w-2xl text-lg !text-white/80">{tr(data.body)}</Text>
          <Buttons list={data.buttons} center />
        </Reveal>
      </div>
    </section>
  )
}

function TextBlock({ data }) {
  const { tr } = useSite()
  return (
    <section className="wrap py-24">
      <div className={data.image ? 'grid items-center gap-12 lg:grid-cols-2' : 'mx-auto max-w-3xl text-center'}>
        <div>
          <Heading eyebrow={tr(data.eyebrow)} title={tr(data.title)} center={!data.image} />
          <Text>{tr(data.body)}</Text>
          <Buttons list={data.buttons} center={!data.image} />
        </div>
        {data.image && <Reveal><Img src={data.image} alt={tr(data.title)} className="w-full rounded-2xl border border-line" /></Reveal>}
      </div>
    </section>
  )
}

function Banner({ data }) {
  const { tr } = useSite()
  return (
    <section className="felt relative my-10 overflow-hidden border-y border-gold/25 text-center">
      {data.image && <Img src={data.image} className="absolute inset-0 h-full w-full opacity-40" />}
      <div className="wrap relative py-24">
        <Heading eyebrow={tr(data.eyebrow)} title={tr(data.title)} center />
        <Text className="mx-auto max-w-2xl">{tr(data.body)}</Text>
        <Buttons list={data.buttons} center />
      </div>
    </section>
  )
}

export function CompanyInfo() {
  const { settings, t, tr } = useSite()
  const c = settings.company || {}
  const rows = [[t('reg_address'), tr(c.address)], [t('rc'), tr(c.rc)], [t('ice'), c.ice], [t('legal'), tr(c.legal)]].filter((r) => r[1])
  return (
    <dl className="mx-auto grid max-w-4xl gap-px overflow-hidden rounded-2xl border border-gold/30 bg-line sm:grid-cols-2">
      {rows.map(([k, v]) => <div key={k} className="bg-panel p-6"><dt className="eyebrow !tracking-[0.2em]">{k}</dt><dd className="mt-2 text-white"><bdi>{v}</bdi></dd></div>)}
    </dl>
  )
}

const LISTS = {
  branches: { table: 'branches', card: BranchCard, cols: 2 },
  founders: { table: 'founders', card: PersonCard, cols: 2 },
  team: { table: 'team_members', card: PersonCard, cols: 4 },
  partners: { table: 'partners', card: PartnerCard, cols: 4 },
  tournaments: { table: 'tournaments', card: TournamentCard, cols: 3 },
  programs: { table: 'programs', card: ProgramCard, cols: 4 },
  events: { table: 'events', card: ProgramCard, cols: 3 },
  facilities: { table: 'facilities', card: FacilityCard, cols: 4 },
}

function ListSection({ type, data }) {
  const { tr, t } = useSite()
  const { table, card: Card, cols } = LISTS[type]
  const state = useRows(table)
  // On the homepage an empty collection is hidden rather than shown as a blank block.
  if (!state.rows.length) return null
  const limit = Number(data.limit) || (type === 'programs' || type === 'facilities' ? 8 : 6)
  return (
    <section className="wrap py-20">
      <Heading eyebrow={tr(data.eyebrow)} title={tr(data.title)} />
      <Text className="-mt-6 mb-10 max-w-3xl">{tr(data.body)}</Text>
      <Grid cols={cols}>{state.rows.slice(0, limit).map((r) => <Card key={r.id} item={r} table={table} large={type === 'founders'} />)}</Grid>
      <div className="mt-10"><SmartLink to={pagePath(type)} className="btn-line">{t('view_all')}</SmartLink></div>
    </section>
  )
}

function GallerySection({ data }) {
  const { tr } = useSite()
  const state = useRows('gallery_items')
  const items = state.rows.filter((r) => r.image_url).slice(0, Number(data.limit) || 8)
  if (!items.length) return null
  return <section className="wrap py-20"><Heading eyebrow={tr(data.eyebrow)} title={tr(data.title)} /><Gallery images={items.map((i) => i.image_url)} captions={items.map((i) => tr(i.caption))} /></section>
}

export default function Sections({ doc }) {
  const { tr, preview, settings } = useSite()
  const sections = (doc?.sections || []).filter((s) => s.visible !== false)
  return sections.map((s) => {
    const d = s.data || {}
    if (s.type === 'hero') return <Hero key={s.id} data={d} />
    if (s.type === 'text') return <TextBlock key={s.id} data={d} />
    if (s.type === 'banner') return <Banner key={s.id} data={d} />
    if (s.type === 'gallery') return <GallerySection key={s.id} data={d} />
    if (s.type === 'company') return <section key={s.id} className="wrap py-20"><Heading eyebrow={tr(d.eyebrow)} title={tr(d.title)} center /><CompanyInfo /></section>
    if (s.type === 'contact') return (
      <section key={s.id} className="wrap py-20 text-center">
        <Heading eyebrow={tr(d.eyebrow)} title={tr(d.title)} center /><Text>{tr(d.body)}</Text>
        <p className="mt-6 text-gold-light" dir="ltr">{[settings.contact?.phone, settings.contact?.email].filter(Boolean).join('  ·  ')}</p>
        <Buttons list={d.buttons} center />
        {d.map && <div className="mt-8"><MapEmbed query={d.map} title={tr(d.title)} /></div>}
      </section>
    )
    if (LISTS[s.type]) return <ListSection key={s.id} type={s.type} data={d} />
    return preview ? <p key={s.id}>Unknown section</p> : null
  })
}
