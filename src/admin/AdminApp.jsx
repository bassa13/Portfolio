import { useEffect, useState } from 'react'
import { Link, NavLink, Route, Routes, useLocation } from 'react-router-dom'
import { localMode, supabase } from '../lib/supabase'
import { ExternalLink, LogOut, Menu } from '../components/icons'
import Collection from './Collection'
import { SectionsEditor, SettingsEditor } from './Documents'
import MediaLibrary from './Media.jsx'

const MENU = [
  ['', 'Dashboard'], ['homepage', 'Homepage'], ['hero', 'Hero Section'], ['about', 'About Juby Club'], ['branches', 'Branches'],
  ['founders', 'Founders'], ['team_members', 'Team'], ['partners', 'Partners & Sponsors'], ['tournaments', 'Tournaments'],
  ['events', 'Upcoming Events'], ['programs', 'Circuits & Programs'], ['facilities', 'Facilities'], ['gallery_items', 'Gallery'],
  ['media', 'Media Library'], ['contact', 'Contact Information'], ['social_links', 'Social Media'], ['seo', 'SEO Settings'],
  ['settings', 'Website Settings'], ['messages', 'Messages'],
]
const COUNTED = ['branches', 'founders', 'team_members', 'partners', 'tournaments', 'events', 'programs', 'facilities', 'gallery_items']

function Dashboard() {
  const [stats, setStats] = useState(null)
  useEffect(() => {
    Promise.all(COUNTED.map(async (t) => {
      const { data } = await supabase.from(t).select('status')
      return [t, data?.length || 0, data?.filter((r) => r.status === 'draft').length || 0]
    })).then(setStats)
  }, [])
  return (
    <div>
      <h1 className="h-display mb-6 text-3xl">Dashboard</h1>
      <div className="grid gap-4 sm:grid-cols-3">
        {(stats || []).map(([t, n, drafts]) => (
          <Link key={t} to={`/admin/${t}`} className="card card-hover p-5">
            <p className="text-3xl font-bold text-gold">{n}</p>
            <p>{MENU.find((m) => m[0] === t)[1]}</p>
            <p className="text-xs text-white/40">{drafts} draft(s)</p>
          </Link>
        ))}
      </div>
    </div>
  )
}

function Messages() {
  const [rows, setRows] = useState(null)
  const [err, setErr] = useState('')
  const load = () => supabase.from('contact_messages').select('*').order('created_at', { ascending: false }).then(({ data, error }) => { setRows(data || []); setErr(error?.message || '') })
  useEffect(() => { load() }, [])
  const act = async (p) => { const { error } = await p; if (error) setErr(error.message); load() }
  return (
    <div className="max-w-3xl">
      <h1 className="h-display mb-6 text-3xl">Messages</h1>
      {err && <p className="text-red-300">{err}</p>}
      {rows && !rows.length && <p className="text-white/40">No messages yet.</p>}
      <ul className="space-y-3">
        {(rows || []).map((m) => (
          <li key={m.id} className={`card p-4 ${m.handled ? 'opacity-50' : ''}`}>
            <p className="font-semibold">{m.name} <span className="text-xs text-white/40">{new Date(m.created_at).toLocaleString()}</span></p>
            <p className="text-sm text-gold-light">{[m.email, m.phone].filter(Boolean).join(' · ')}</p>
            <p className="mt-2 whitespace-pre-line text-sm">{m.message}</p>
            <div className="mt-3 flex gap-4 text-xs">
              <button onClick={() => act(supabase.from('contact_messages').update({ handled: !m.handled }).eq('id', m.id))}>{m.handled ? 'Mark as new' : 'Mark as handled'}</button>
              <button className="text-red-300" onClick={() => confirm('Delete this message permanently?') && act(supabase.from('contact_messages').delete().eq('id', m.id))}>Delete</button>
            </div>
          </li>
        ))}
      </ul>
    </div>
  )
}

function Login({ error, onAttempt }) {
  const [msg, setMsg] = useState('')
  const [busy, setBusy] = useState(false)
  const [locked, setLocked] = useState(false)
  useEffect(() => { if (localMode) supabase.auth.needsPassword().then(setLocked) }, [])
  const open = localMode && !locked
  async function submit(e) {
    e.preventDefault(); setBusy(true); setMsg(''); onAttempt?.()
    try {
      const form = Object.fromEntries(new FormData(e.currentTarget))
      const email = typeof form.email === 'string' ? form.email.trim() : undefined
      const password = typeof form.password === 'string' ? form.password : undefined
      const { error } = await supabase.auth.signInWithPassword({ email, password })
      if (error) setMsg(error.message)
    } catch (err) {
      setMsg(err?.message || 'Unable to sign in. Check your connection and Supabase settings.')
    } finally {
      setBusy(false)
    }
  }
  return (
    <div className="felt grid min-h-screen place-items-center p-6">
      <form onSubmit={submit} className="card w-full max-w-sm space-y-4 p-8">
        <h1 className="h-display text-center text-3xl">JUBY CLUB</h1>
        <p className="eyebrow text-center">Administration</p>
        {open ? <p className="text-center text-sm text-white/60">Local mode: no password needed. Data stays on this computer.</p> : <>
        {localMode
          ? <input className="input" name="email" placeholder="User name or email (optional)" aria-label="User name or email" autoComplete="username" />
          : <input className="input" name="email" type="email" required placeholder="Email" aria-label="Email" autoComplete="username" />}
        <input className="input" name="password" type="password" required placeholder="Password" aria-label="Password" autoComplete="current-password" />
        </>}
        <button className="btn-gold w-full" disabled={busy}>{busy ? 'Signing in…' : open ? 'Enter admin' : 'Sign in'}</button>
        {(msg || error) && <p role="alert" className="text-center text-sm text-red-300">{msg || error}</p>}
      </form>
    </div>
  )
}

export default function AdminApp() {
  const [auth, setAuth] = useState({ state: 'loading' })
  const [open, setOpen] = useState(false)
  const { pathname } = useLocation()
  useEffect(() => setOpen(false), [pathname])
  useEffect(() => {
    document.title = 'Admin | JUBY CLUB'
    document.documentElement.dir = 'ltr'
    document.documentElement.lang = 'en'
    let active = true
    let lastUser
    const check = async (session) => {
      if (!active) return
      const id = session?.user?.id || null
      if (id === lastUser) return
      lastUser = id
      if (!id) return setAuth((a) => ({ state: 'out', error: a.error }))
      try {
        const { data, error } = await supabase.rpc('is_admin')
        if (!active) return
        if (data === true) return setAuth({ state: 'in', email: session.user.email })
        setAuth({ state: 'out', error: error?.message || 'This account is not an administrator.' })
      } catch (err) {
        if (!active) return
        setAuth({ state: 'out', error: err?.message || 'Could not verify administrator status.' })
      }
      supabase.auth.signOut().catch(() => {})
    }
    // setTimeout: supabase-js must not be called synchronously inside this callback.
    const { data } = supabase.auth.onAuthStateChange((_, session) => setTimeout(() => check(session), 0))
    supabase.auth.getSession?.().then(({ data: { session } }) => check(session)).catch(() => {
      if (active) setAuth({ state: 'out', error: '' })
    })
    return () => { active = false; data.subscription.unsubscribe() }
  }, [])

  if (auth.state === 'loading') return <p className="p-10">Loading…</p>
  if (auth.state === 'out') return <Login error={auth.error} onAttempt={() => setAuth((a) => ({ ...a, error: '' }))} />
  return (
    <div className="min-h-screen lg:flex">
      <aside className="border-line bg-black lg:sticky lg:top-0 lg:h-screen lg:w-64 lg:shrink-0 lg:overflow-y-auto lg:border-r">
        <div className="flex items-center justify-between p-4">
          <p className="font-display text-xl tracking-widest">JUBY <span className="text-gold">ADMIN</span></p>
          <button className="lg:hidden" aria-label="Menu" onClick={() => setOpen(!open)}><Menu /></button>
        </div>
        <nav className={`${open ? 'block' : 'hidden'} space-y-0.5 px-2 pb-4 lg:block`}>
          {MENU.map(([path, label]) => <NavLink key={path} end to={`/admin/${path}`} className={({ isActive }) => `block rounded-lg px-3 py-2 text-sm ${isActive ? 'bg-gold/15 text-gold' : 'text-white/65 hover:bg-white/5'}`}>{label}</NavLink>)}
          <a href="/?preview=0" target="_blank" rel="noreferrer" className="mt-4 flex items-center gap-2 px-3 py-2 text-sm text-white/65"><ExternalLink size={15} /> View website</a>
          <button className="flex items-center gap-2 px-3 py-2 text-sm text-white/65" onClick={() => { sessionStorage.removeItem('preview'); supabase.auth.signOut() }}><LogOut size={15} /> Sign out</button>
          <p className="truncate px-3 text-xs text-white/30">{auth.email}</p>
        </nav>
      </aside>
      <main className="min-w-0 flex-1 p-4 sm:p-8">
        <Routes>
          <Route index element={<Dashboard />} />
          <Route path="homepage" element={<SectionsEditor key="home" docKey="homepage" title="Homepage Management" />} />
          <Route path="hero" element={<SectionsEditor key="hero" docKey="homepage" title="Hero Section" only="hero" />} />
          <Route path="about" element={<SectionsEditor key="about" docKey="about" title="About Juby Club" />} />
          {[...COUNTED, 'social_links'].map((t) => <Route key={t} path={t} element={<Collection key={t} table={t} />} />)}
          <Route path="media" element={<><h1 className="h-display mb-6 text-3xl">Media Library</h1><MediaLibrary /></>} />
          <Route path="contact" element={<SettingsEditor key="c" kind="contact" />} />
          <Route path="seo" element={<SettingsEditor key="s" kind="seo" />} />
          <Route path="settings" element={<SettingsEditor key="w" kind="site" />} />
          <Route path="messages" element={<Messages />} />
        </Routes>
      </main>
    </div>
  )
}
