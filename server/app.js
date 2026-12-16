import express from 'express'
import { createClient } from '@supabase/supabase-js'

const url = process.env.VITE_SUPABASE_URL
const anon = process.env.VITE_SUPABASE_ANON_KEY
const service = process.env.SUPABASE_SERVICE_ROLE_KEY
const client = (key) => url && key ? createClient(url, key, { auth: { persistSession: false, autoRefreshToken: false } }) : null

export const app = express()
app.disable('x-powered-by')
app.set('trust proxy', 1)
app.use(express.json({ limit: '10kb' }))

// Best-effort limit (per server instance) against contact-form spam.
const hits = new Map()
function limited(ip) {
  const now = Date.now()
  if (hits.size > 5000) hits.clear()
  const list = (hits.get(ip) || []).filter((t) => now - t < 10 * 60 * 1000)
  list.push(now); hits.set(ip, list)
  return list.length > 5
}
const clean = (v, max) => (typeof v === 'string' ? v.trim().slice(0, max) : '')

app.get('/api/health', (_req, res) => res.json({ ok: true }))

app.post('/api/contact', async (req, res) => {
  const b = req.body || {}
  if (b.company) return res.json({ ok: true }) // honeypot
  if (limited(req.ip)) return res.status(429).json({ error: 'too_many_requests' })
  const row = { name: clean(b.name, 100), email: clean(b.email, 200), phone: clean(b.phone, 40), message: clean(b.message, 3000) }
  if (!row.name || !row.message || (!row.email && !row.phone)) return res.status(400).json({ error: 'missing_fields' })
  const db = client(service)
  if (!db) return res.status(503).json({ error: 'not_configured' })
  const { error } = await db.from('contact_messages').insert(row)
  if (error) { console.error(error.message); return res.status(500).json({ error: 'server_error' }) }
  res.json({ ok: true })
})

const site = (req) => (process.env.SITE_URL || `${req.protocol}://${req.get('host')}`).replace(/\/$/, '')

app.get(['/sitemap.xml', '/api/sitemap'], async (req, res) => {
  const base = site(req)
  const paths = ['', 'about', 'branches', 'founders', 'team', 'partners', 'tournaments', 'events', 'programs', 'facilities', 'contact']
  const db = client(anon) // anon key: RLS only returns public rows
  if (db) {
    for (const t of ['branches', 'tournaments', 'programs', 'events']) {
      const { data } = await db.from(t).select('id')
      for (const r of data || []) paths.push(`${t}/${r.id}`)
    }
  }
  const esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;')
  res.type('application/xml').send(`<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${paths.map((p) => `<url><loc>${esc(`${base}/${p}`)}</loc></url>`).join('')}</urlset>`)
})

app.get(['/robots.txt', '/api/robots'], (req, res) => res.type('text/plain').send(`User-agent: *\nAllow: /\nDisallow: /admin\nSitemap: ${site(req)}/sitemap.xml\n`))
