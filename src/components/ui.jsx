import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { ChevronLeft, ChevronRight, Facebook, Globe, Instagram, Linkedin, Music2, X, Youtube, MessageCircle } from './icons'
import { useSite } from '../lib/site'

export function Reveal({ children, className = '', delay = 0 }) {
  const ref = useRef(null)
  const [on, setOn] = useState(false)
  useEffect(() => {
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { setOn(true); io.disconnect() } }, { threshold: 0.08 })
    io.observe(ref.current)
    return () => io.disconnect()
  }, [])
  return <div ref={ref} className={`reveal ${on ? 'in' : ''} ${className}`} style={{ transitionDelay: `${delay}ms` }}>{children}</div>
}

export function Img({ src, alt = '', className = '', contain }) {
  if (!src) return <div className={`felt grid place-items-center ${className}`} role="img" aria-label={alt}><span className="font-display text-3xl text-gold/40">JC</span></div>
  return <img src={src} alt={alt} loading="lazy" decoding="async" className={`${contain ? 'object-contain' : 'object-cover'} ${className}`} />
}

// Only http(s), mailto, tel and in-site links are rendered.
export const safeUrl = (u) => (/^(https?:\/\/|mailto:|tel:|\/(?!\/))/i.test(u || '') ? u : null)

export function SmartLink({ to, className, children }) {
  const url = safeUrl(to)
  if (!url) return null
  return url.startsWith('/') ? <Link to={url} className={className}>{children}</Link>
    : <a href={url} className={className} target="_blank" rel="noopener noreferrer">{children}</a>
}

export function Heading({ eyebrow, title, center }) {
  if (!eyebrow && !title) return null
  return (
    <Reveal className={`mb-12 ${center ? 'text-center' : ''}`}>
      {eyebrow && <p className="eyebrow mb-3">{eyebrow}</p>}
      {title && <h2 className="h-display text-3xl sm:text-5xl">{title}</h2>}
      <div className={`mt-5 h-px w-20 bg-gradient-to-r from-gold to-transparent ${center ? 'mx-auto' : ''}`} />
    </Reveal>
  )
}

export function State({ loading, error, rows }) {
  const { t } = useSite()
  if (loading) return <p className="py-10 text-center text-white/50" aria-live="polite">{t('loading')}</p>
  if (error) return <p className="py-10 text-center text-red-300">{t('load_error')}</p>
  if (!rows?.length) return <p className="rounded-2xl border border-dashed border-line py-14 text-center text-white/45">{t('empty')}</p>
  return null
}

const ICONS = { instagram: Instagram, facebook: Facebook, tiktok: Music2, youtube: Youtube, linkedin: Linkedin, whatsapp: MessageCircle, website: Globe }
export function Socials({ item, links }) {
  const list = links || Object.keys(ICONS).filter((k) => item?.[k]).map((k) => ({
    platform: k, url: k === 'whatsapp' ? `https://wa.me/${item[k].replace(/\D/g, '')}` : item[k],
  }))
  if (!list.length) return null
  return (
    <div className="flex flex-wrap gap-2">
      {list.map((l, i) => {
        const Icon = ICONS[l.platform] || Globe
        return safeUrl(l.url) && (
          <a key={i} href={l.url} target="_blank" rel="noopener noreferrer" aria-label={l.platform}
            className="grid h-10 w-10 place-items-center rounded-full border border-line text-gold transition hover:border-gold hover:bg-gold/10"><Icon size={17} /></a>
        )
      })}
    </div>
  )
}

export function Gallery({ images, captions = [] }) {
  const [open, setOpen] = useState(null)
  const n = images.length
  useEffect(() => {
    if (open === null) return
    const key = (e) => {
      if (e.key === 'Escape') setOpen(null)
      if (e.key === 'ArrowRight') setOpen((i) => (i + 1) % n)
      if (e.key === 'ArrowLeft') setOpen((i) => (i - 1 + n) % n)
    }
    window.addEventListener('keydown', key)
    return () => window.removeEventListener('keydown', key)
  }, [open, n])
  return (
    <>
      <div className="grid grid-cols-2 gap-3 md:grid-cols-3 lg:grid-cols-4">
        {images.map((src, i) => (
          <button key={src + i} onClick={() => setOpen(i)} className="group overflow-hidden rounded-xl border border-line">
            <Img src={src} alt={captions[i] || ''} className="aspect-square w-full transition duration-700 group-hover:scale-110" />
          </button>
        ))}
      </div>
      {open !== null && images[open] && (
        <div role="dialog" aria-modal="true" className="fixed inset-0 z-[60] flex items-center justify-center bg-black/95 p-4" onClick={() => setOpen(null)}>
          <img src={images[open]} alt={captions[open] || ''} className="max-h-[85vh] max-w-full rounded-lg object-contain" onClick={(e) => e.stopPropagation()} />
          {captions[open] && <p className="absolute bottom-5 text-sm text-white/70">{captions[open]}</p>}
          <button aria-label="Close" className="absolute end-4 top-4 p-2 text-white"><X /></button>
          {n > 1 && [[-1, ChevronLeft, 'left-2'], [1, ChevronRight, 'right-2']].map(([d, Icon, pos]) => (
            <button key={d} aria-label={d > 0 ? 'Next' : 'Previous'} className={`absolute ${pos} p-3 text-white`}
              onClick={(e) => { e.stopPropagation(); setOpen((open + d + n) % n) }}><Icon size={32} /></button>
          ))}
        </div>
      )}
    </>
  )
}

export { default as MapEmbed } from './MoroccoMap'
