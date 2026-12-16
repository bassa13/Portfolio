import { useRows, useSite } from '../lib/site'
import { safeUrl } from './ui'

function Logo({ item, hidden }) {
  const url = item.website ? safeUrl(item.website) : null
  const Tag = url ? 'a' : 'div'
  return (
    <Tag {...(url ? { href: url, target: '_blank', rel: 'noreferrer', tabIndex: hidden ? -1 : 0 } : {})} aria-hidden={hidden || undefined}
      className="mx-3 flex h-24 w-44 shrink-0 items-center justify-center rounded-xl border border-gold/20 bg-white px-4 py-3 transition hover:border-gold">
      {item.logo_url
        ? <img src={item.logo_url} alt={hidden ? '' : item.name} className="max-h-full max-w-full object-contain" />
        : <span className="text-center font-display font-semibold text-ink">{item.name}</span>}
    </Tag>
  )
}

// Sliding strip of every published partner and sponsor, managed in Admin > Partners & Sponsors.
export default function PartnerBanner() {
  const { t } = useSite()
  const { rows } = useRows('partners')
  if (!rows.length) return null
  // Repeat a short list so one lap is always wider than the screen; two laps make the loop seamless.
  const lap = Array.from({ length: Math.ceil(10 / rows.length) }, () => rows).flat()
  return (
    <section className="border-t border-gold/25 bg-panel py-10" aria-label={t('partners_banner')}>
      <p className="eyebrow mb-6 text-center">{t('partners_banner')}</p>
      <div className="marquee overflow-hidden" dir="ltr">
        <div className="marquee-track flex w-max" style={{ animationDuration: `${lap.length * 3}s` }}>
          {[...lap, ...lap].map((item, i) => <Logo key={i} item={item} hidden={i >= rows.length} />)}
        </div>
      </div>
    </section>
  )
}
