import { CITIES, OUTLINE, VIEW } from '../lib/morocco'
import { useSite } from '../lib/site'
import { pick } from '../lib/i18n'
import { MapPin } from './icons'

const NAMES = {
  rabat: ['Rabat', 'Rabat', 'الرباط'], casablanca: ['Casablanca', 'Casablanca', 'الدار البيضاء'], marrakech: ['Marrakech', 'Marrakech', 'مراكش'],
  agadir: ['Agadir', 'Agadir', 'أكادير'], tarfaya: ['Tarfaya', 'Tarfaya', 'طرفاية'], laayoune: ['Laâyoune', 'Laâyoune', 'العيون'], dakhla: ['Dakhla', 'Dakhla', 'الداخلة'],
}
const CLUBS = { tarfaya: /tarfaya|طرفاية/i, laayoune: /la[aâ]youne|العيون/i }

// The club's own map of Morocco, with the branches marked. Directions open in Google Maps.
export default function MoroccoMap({ query, title }) {
  const { lang, t } = useSite()
  if (!query) return null
  const name = (k) => { const [en, fr, ar] = NAMES[k]; return pick({ en, fr, ar }, lang) }
  const active = Object.keys(CLUBS).find((k) => CLUBS[k].test(`${query} ${title || ''}`))
  return (
    <figure className="felt overflow-hidden rounded-2xl border border-line">
      <svg viewBox={`-10 -10 ${VIEW[0] + 20} ${VIEW[1] + 20}`} className="h-[28rem] w-full" role="img" aria-label={title} direction="ltr">
        <path d={OUTLINE} className="fill-gold/15 stroke-gold" strokeWidth="1.5" strokeLinejoin="round" />
        {Object.entries(CITIES).map(([k, [x, y]]) => {
          const club = k in CLUBS, on = k === active
          return (
            <g key={k}>
              {on && <circle cx={x} cy={y} r="16" className="animate-pulse fill-gold/40" />}
              <circle cx={x} cy={y} r={club ? 8 : 4} className={club ? 'fill-gold-light stroke-ink' : 'fill-white/50'} strokeWidth="2" />
              <text x={x + 20} y={y + 7} fontSize={club ? 24 : 19} className={club ? `font-display font-bold ${on || !active ? 'fill-white' : 'fill-white/70'}` : 'fill-white/45'}>{name(k)}</text>
            </g>
          )
        })}
      </svg>
      <figcaption className="flex justify-center border-t border-line p-3">
        <a className="btn-line !px-4 !py-2" target="_blank" rel="noreferrer" href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(query)}`}><MapPin size={15} /> {t('open_maps')}</a>
      </figcaption>
    </figure>
  )
}
