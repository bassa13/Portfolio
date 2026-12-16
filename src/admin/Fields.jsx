import { useState } from 'react'
import { ArrowDown, ArrowUp, Plus, Trash2 } from '../components/icons'
import { MediaPicker } from './Media.jsx'

const LANGS = [['en', 'English'], ['fr', 'Français'], ['ar', 'العربية']]

export const move = (list, i, d) => {
  const next = [...list]; const j = i + d
  if (j < 0 || j >= next.length) return list
  ;[next[i], next[j]] = [next[j], next[i]]
  return next
}

function I18n({ value, onChange, multiline, label, placeholder }) {
  const [lang, setLang] = useState('en')
  // A value saved as plain text before the field became translatable is kept as its English and French text.
  const v = typeof value === 'string' ? { en: value, fr: value } : value || {}
  const Tag = multiline ? 'textarea' : 'input'
  return (
    <div>
      <div className="mb-1 flex gap-1">
        {LANGS.map(([k, l]) => <button type="button" key={k} onClick={() => setLang(k)} className={`rounded px-2 py-0.5 text-[11px] ${lang === k ? 'bg-gold text-ink' : v[k] ? 'text-gold' : 'text-white/40'}`}>{l}</button>)}
      </div>
      <Tag aria-label={`${label} (${lang})`} dir={lang === 'ar' ? 'rtl' : 'ltr'} className={`input ${multiline ? 'min-h-28' : ''}`} placeholder={placeholder?.[lang]} value={v[lang] || ''} onChange={(e) => onChange({ ...v, [lang]: e.target.value })} />
    </div>
  )
}

function ImageField({ value, onChange }) {
  const [open, setOpen] = useState(false)
  return (
    <div className="flex items-center gap-3">
      {value ? <img src={value} alt="" className="h-20 w-28 rounded-lg border border-line bg-black object-cover" /> : <div className="grid h-20 w-28 place-items-center rounded-lg border border-dashed border-line text-xs text-white/30">No image</div>}
      <button type="button" className="btn-line !px-4 !py-2" onClick={() => setOpen(true)}>{value ? 'Replace' : 'Choose / upload'}</button>
      {value && <button type="button" className="text-sm text-red-300" onClick={() => onChange('')}>Remove</button>}
      {open && <MediaPicker onClose={() => setOpen(false)} onPick={(m) => { onChange(m.url); setOpen(false) }} />}
    </div>
  )
}

function GalleryField({ value, onChange }) {
  const [open, setOpen] = useState(false)
  const list = value || []
  return (
    <div>
      <div className="flex flex-wrap gap-2">
        {list.map((u, i) => (
          <div key={u + i} className="w-24">
            <img src={u} alt="" className="h-20 w-24 rounded-lg border border-line object-cover" />
            <div className="flex justify-between text-white/50">
              <button type="button" aria-label="Move earlier" onClick={() => onChange(move(list, i, -1))}><ArrowUp size={14} className="-rotate-90" /></button>
              <button type="button" aria-label="Remove" className="text-red-300" onClick={() => onChange(list.filter((_, j) => j !== i))}><Trash2 size={14} /></button>
              <button type="button" aria-label="Move later" onClick={() => onChange(move(list, i, 1))}><ArrowDown size={14} className="-rotate-90" /></button>
            </div>
          </div>
        ))}
        <button type="button" className="grid h-20 w-24 place-items-center rounded-lg border border-dashed border-gold/40 text-gold" aria-label="Add photo" onClick={() => setOpen(true)}><Plus /></button>
      </div>
      {open && <MediaPicker onClose={() => setOpen(false)} onPick={(m) => { onChange([...list, m.url]); setOpen(false) }} />}
    </div>
  )
}

function Buttons({ value, onChange }) {
  const list = value || []
  const set = (i, patch) => onChange(list.map((b, j) => (j === i ? { ...b, ...patch } : b)))
  return (
    <div className="space-y-3">
      {list.map((b, i) => (
        <div key={i} className="grid items-end gap-2 rounded-lg border border-line p-3 sm:grid-cols-[1fr_1fr_auto]">
          <I18n label="Button label" value={b.label} onChange={(label) => set(i, { label })} />
          <input className="input" aria-label="Button link" placeholder="/contact or https://…" value={b.url || ''} onChange={(e) => set(i, { url: e.target.value })} />
          <button type="button" aria-label="Remove button" className="p-2 text-red-300" onClick={() => onChange(list.filter((_, j) => j !== i))}><Trash2 size={16} /></button>
        </div>
      ))}
      <button type="button" className="text-sm text-gold" onClick={() => onChange([...list, { label: {}, url: '' }])}>+ Add button</button>
    </div>
  )
}

const toLines = (v) => (v?.rounds || []).flatMap((r) => r.matches.map((m) => [r.size, r.raceTo, m.n, m.a, m.sa, m.sb, m.b, m.table ?? '', m.time ?? ''].join('; '))).join('\n')
const fromLines = (text) => {
  const rounds = new Map()
  for (const line of text.split('\n')) {
    const [size, raceTo, n, a, sa, sb, b, table, time] = line.split(';').map((s) => s.trim())
    if (!Number(size) || !a || !b) continue
    if (!rounds.has(Number(size))) rounds.set(Number(size), { size: Number(size), raceTo: Number(raceTo) || 0, matches: [] })
    rounds.get(Number(size)).matches.push({ n: Number(n), a, sa: sa || '', sb: sb || '', b, table: Number(table) || null, time: time || '' })
  }
  return [...rounds.values()].sort((x, y) => y.size - x.size)
}

function BracketField({ value, onChange }) {
  const [text, setText] = useState(() => toLines(value))
  return <textarea className="input min-h-48 font-mono text-xs" dir="ltr" aria-label="Bracket matches" value={text}
    onChange={(e) => { setText(e.target.value); onChange({ ...value, rounds: fromLines(e.target.value) }) }} />
}

// field = { name, label, type, options, required, hint }
export function Field({ field, value, onChange }) {
  const { type, label, options, required, hint } = field
  const common = { className: 'input', 'aria-label': label, required, value: value ?? '', onChange: (e) => onChange(e.target.value) }
  let input
  if (type === 'i18n' || type === 'i18ntext') input = <I18n label={label} multiline={type === 'i18ntext'} value={value} onChange={onChange} placeholder={field.placeholder} />
  else if (type === 'image') input = <ImageField value={value} onChange={onChange} />
  else if (type === 'gallery') input = <GalleryField value={value} onChange={onChange} />
  else if (type === 'bracket') input = <BracketField value={value} onChange={onChange} />
  else if (type === 'buttons') input = <Buttons value={value} onChange={onChange} />
  else if (type === 'textarea') input = <textarea {...common} className="input min-h-28" />
  else if (type === 'select') input = <select {...common}>{options.map(([v, l]) => <option key={v} value={v}>{l}</option>)}</select>
  else if (type === 'checkbox') input = <input type="checkbox" className="h-5 w-5 accent-[#c9a24b]" aria-label={label} checked={!!value} onChange={(e) => onChange(e.target.checked)} />
  else input = <input {...common} type={type || 'text'} min={type === 'number' ? 0 : undefined} />
  return (
    <div>
      <p className="mb-1.5 text-sm font-semibold text-white/80">{label}{required && <span className="text-gold"> *</span>}</p>
      {input}
      {hint && <p className="mt-1 text-xs text-white/40">{hint}</p>}
    </div>
  )
}
