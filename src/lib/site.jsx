import { createContext, useCallback, useContext, useEffect, useState } from 'react'
import { useLocation } from 'react-router-dom'
import { supabase } from './supabase'
import { pick, uiText } from './i18n'

const Ctx = createContext(null)
export const useSite = () => useContext(Ctx)

// Preview mode (?preview=1) is honoured only for a signed-in admin; RLS enforces it server-side too.
function usePreview() {
  const { search } = useLocation()
  const [preview, setPreview] = useState(null)
  useEffect(() => {
    const q = new URLSearchParams(search).get('preview')
    if (q === '1') sessionStorage.setItem('preview', '1')
    if (q === '0') sessionStorage.removeItem('preview')
    if (sessionStorage.getItem('preview') !== '1') return setPreview(false)
    supabase.rpc('is_admin').then(({ data }) => setPreview(data === true))
  }, [search])
  return preview
}

export function SiteProvider({ children }) {
  const preview = usePreview()
  const [lang, setLangState] = useState(() => { try { return localStorage.getItem('lang') } catch { return null } })
  const [docs, setDocs] = useState(null)
  const [version, setVersion] = useState(0)
  const [error, setError] = useState(false)

  useEffect(() => {
    if (preview === null) return
    supabase.from(preview ? 'document_drafts' : 'documents').select('key,data').then(({ data, error }) => {
      if (error) return setError(true)
      setDocs(Object.fromEntries(data.map((d) => [d.key, d.data])))
    })
  }, [preview, version])

  useEffect(() => {
    let timer
    const channel = supabase.channel('site').on('postgres_changes', { event: '*', schema: 'public' }, () => {
      clearTimeout(timer)
      timer = setTimeout(() => setVersion((v) => v + 1), 400)
    }).subscribe()
    return () => { clearTimeout(timer); supabase.removeChannel(channel) }
  }, [])

  const settings = docs?.settings || {}
  const active = lang || settings.defaultLang || 'en'
  const setLang = useCallback((l) => { setLangState(l); try { localStorage.setItem('lang', l) } catch { /* private mode */ } }, [])
  useEffect(() => {
    document.documentElement.lang = active
    document.documentElement.dir = active === 'ar' ? 'rtl' : 'ltr'
  }, [active])

  const value = {
    lang: active, setLang, preview, docs, settings, version, error,
    t: (k) => uiText(k, active, settings.texts),
    tr: (v) => pick(v, active),
  }
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>
}

// Published rows only (plus drafts in preview), ordered by the admin's display order.
export function useRows(table) {
  const { preview, version } = useSite()
  const [state, setState] = useState({ rows: [], loading: true, error: false })
  useEffect(() => {
    if (preview === null) return
    let alive = true
    let q = supabase.from(table).select('*').order('position').order('created_at')
    if (preview) q = q.neq('status', 'archived')
    else q = table === 'programs' || table === 'events' ? q.in('status', ['published', 'announcement']) : q.eq('status', 'published')
    q.then(({ data, error }) => alive && setState({ rows: data || [], loading: false, error: !!error }))
    return () => { alive = false }
  }, [table, preview, version])
  return state
}

export function useSeo(pageKey, title, description, image) {
  const { settings, tr, t } = useSite()
  const page = settings.pages?.[pageKey]
  const name = settings.siteName || 'JUBY CLUB'
  const full = pageKey === 'home'
    ? tr(page?.seoTitle) || tr(settings.seo?.title) || name
    : `${title || tr(page?.seoTitle) || tr(page?.title) || t(`nav_${pageKey}`)} | ${name}`
  const desc = description || tr(page?.seoDescription) || tr(settings.seo?.description)
  const img = image || page?.image || settings.seo?.image
  useEffect(() => {
    document.title = full
    const set = (attr, key, value) => {
      let el = document.head.querySelector(`meta[${attr}="${key}"]`)
      if (!el) { el = document.createElement('meta'); el.setAttribute(attr, key); document.head.appendChild(el) }
      el.setAttribute('content', value || '')
    }
    set('name', 'description', desc)
    set('property', 'og:title', full)
    set('property', 'og:description', desc)
    set('property', 'og:image', img)
  }, [full, desc, img])
}
