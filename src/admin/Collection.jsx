import { useCallback, useEffect, useState } from 'react'
import { supabase } from '../lib/supabase'
import { pick } from '../lib/i18n'
import { ArrowDown, ArrowUp, Eye, Pencil, Plus, Trash2 } from '../components/icons'
import { Field, move } from './Fields'
import { COLLECTIONS } from './schema'

const nameOf = (r) => pick(r.name, 'en') || pick(r.title, 'en') || pick(r.caption, 'en') || r.url || '(untitled)'
const imageOf = (r) => r.photo_url || r.logo_url || r.poster_url || r.cover_url || r.image_url
const PREVIEW = { team_members: '/team', social_links: '/', gallery_items: '/facilities' }

// Empty inputs are stored as null so optional numbers, dates and references stay valid.
function toRow(fields, form) {
  const row = {}
  for (const f of fields) {
    let v = form[f.name]
    if (v === undefined) continue
    if (v === '' && ['number', 'date', 'ref', 'image'].includes(f.type)) v = null
    if (f.type === 'number' && v !== null) v = Number(v)
    row[f.name] = v
  }
  return row
}

function Editor({ table, config, record, branches, onClose }) {
  const [form, setForm] = useState(record)
  const [dirty, setDirty] = useState(false)
  const [busy, setBusy] = useState(false)
  const [err, setErr] = useState('')
  useEffect(() => {
    if (!dirty) return
    const warn = (e) => e.preventDefault()
    window.addEventListener('beforeunload', warn)
    return () => window.removeEventListener('beforeunload', warn)
  }, [dirty])
  async function save(e) {
    e.preventDefault(); setBusy(true); setErr('')
    const row = toRow(config.fields, form)
    const res = record.id ? await supabase.from(table).update(row).eq('id', record.id).select().single() : await supabase.from(table).insert({ ...row, position: record.position }).select().single()
    setBusy(false)
    if (res.error) return setErr(res.error.message)
    onClose(true)
  }
  return (
    <form onSubmit={save} className="max-w-3xl space-y-6">
      <h1 className="h-display text-3xl">{record.id ? 'Edit' : 'New'} {config.one}</h1>
      {config.fields.map((f) => {
        const field = f.type === 'ref' ? { ...f, type: 'select', options: [['', '—'], ...branches.map((b) => [b.id, pick(b.name, 'en')])] } : f
        return <Field key={f.name} field={field} value={form[f.name]} onChange={(v) => { setForm((s) => ({ ...s, [f.name]: v })); setDirty(true) }} />
      })}
      {err && <p role="alert" className="text-red-300">{err}</p>}
      <div className="sticky bottom-0 flex gap-3 border-t border-line bg-ink py-4">
        <button className="btn-gold" disabled={busy}>{busy ? 'Saving…' : 'Save'}</button>
        <button type="button" className="btn-line" onClick={() => (!dirty || confirm('Discard unsaved changes?')) && onClose(false)}>Cancel</button>
      </div>
    </form>
  )
}

export default function Collection({ table }) {
  const config = COLLECTIONS[table]
  const isProgram = table === 'programs' || table === 'events'
  const [rows, setRows] = useState(null)
  const [branches, setBranches] = useState([])
  const [editing, setEditing] = useState(null)
  const [msg, setMsg] = useState('')
  const [search, setSearch] = useState('')

  const load = useCallback(async () => {
    const { data, error } = await supabase.from(table).select('*').order('position').order('created_at')
    if (error) setMsg(error.message)
    setRows(data || [])
  }, [table])
  useEffect(() => {
    load()
    supabase.from('branches').select('id,name').order('position').then(({ data }) => setBranches(data || []))
  }, [load])

  const act = async (promise, done) => {
    const { error } = await promise
    setMsg(error ? error.message : done || '')
    await load()
  }
  const reorder = async (i, d) => {
    const next = move(rows, i, d)
    if (next === rows) return
    setRows(next)
    const results = await Promise.all(next.map((r, j) => (r.position === j + 1 ? null : supabase.from(table).update({ position: j + 1 }).eq('id', r.id))))
    setMsg(results.find((r) => r?.error)?.error.message || '')
    await load()
  }

  if (editing) return <Editor table={table} config={config} record={editing} branches={branches} onClose={(saved) => { setEditing(null); setMsg(saved ? 'Saved.' : ''); load() }} />
  const create = () => setEditing({
    status: 'draft', position: (rows?.at(-1)?.position || 0) + 1,
    ...(table === 'tournaments' && { phase: 'past' }), ...((table === 'programs' || table === 'events') && { registration_status: 'not_open' }),
    ...(table === 'social_links' && { platform: 'instagram' }),
  })
  const shown = (rows || []).filter((r) => nameOf(r).toLowerCase().includes(search.toLowerCase()))
  return (
    <div>
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <h1 className="h-display text-3xl">{config.label}</h1>
        <div className="flex gap-2">
          <a className="btn-line !px-4 !py-2" href={`${PREVIEW[table] || `/${table}`}?preview=1`} target="_blank" rel="noreferrer"><Eye size={16} /> Preview</a>
          <button className="btn-gold !px-4 !py-2" onClick={create} disabled={!rows}><Plus size={16} /> Add {config.one}</button>
        </div>
      </div>
      <p className="mb-4 text-xs text-white/40">Saving an item with status "Published" makes it live immediately. Keep it as "Draft" to preview first.</p>
      {msg && <p role="status" className="mb-4 rounded-lg border border-gold/30 bg-gold/10 p-3 text-sm">{msg}</p>}
      <input className="input mb-4 max-w-sm" placeholder="Search…" aria-label="Search" value={search} onChange={(e) => setSearch(e.target.value)} />
      {rows && !rows.length && <p className="py-10 text-center text-white/40">Nothing yet. Add the first {config.one}.</p>}
      <ul className="space-y-2">
        {shown.map((r) => {
          const i = rows.indexOf(r)
          const live = r.status === 'published' || r.status === 'announcement'
          return (
            <li key={r.id} className="card flex flex-wrap items-center gap-3 p-3">
              <div className="flex flex-col text-white/40">
                <button aria-label="Move up" disabled={!!search || i === 0} className="disabled:opacity-20" onClick={() => reorder(i, -1)}><ArrowUp size={15} /></button>
                <button aria-label="Move down" disabled={!!search || i === rows.length - 1} className="disabled:opacity-20" onClick={() => reorder(i, 1)}><ArrowDown size={15} /></button>
              </div>
              {imageOf(r) ? <img src={imageOf(r)} alt="" className="h-12 w-12 rounded-lg object-cover" /> : <div className="felt h-12 w-12 rounded-lg" />}
              <div className="min-w-0 flex-1">
                <p className="truncate font-semibold">{nameOf(r)}</p>
                <span className={`text-xs font-bold uppercase ${live ? 'text-emerald-300' : 'text-white/40'}`}>{r.status}{r.phase && ` · ${r.phase}`}</span>
              </div>
              <button className="btn-line !px-3 !py-1.5 text-xs" onClick={() => act(supabase.from(table).update({ status: live ? 'draft' : isProgram ? 'announcement' : 'published' }).eq('id', r.id), live ? 'Hidden from the public site.' : isProgram ? 'Published as an announcement. To mark it confirmed, edit its status.' : 'Published.')}>
                {live ? 'Deactivate' : isProgram ? 'Announce' : 'Publish'}
              </button>
              {r.status !== 'archived' && <button className="text-xs text-white/50 hover:text-white" onClick={() => act(supabase.from(table).update({ status: 'archived' }).eq('id', r.id), 'Archived.')}>Archive</button>}
              <button aria-label="Edit" className="p-2 text-gold" onClick={() => setEditing(r)}><Pencil size={17} /></button>
              <button aria-label="Delete" className="p-2 text-red-300" onClick={() => confirm(`Delete "${nameOf(r)}" permanently? This cannot be undone.`) && act(supabase.from(table).delete().eq('id', r.id), 'Deleted.')}><Trash2 size={17} /></button>
            </li>
          )
        })}
      </ul>
    </div>
  )
}
