import { useState } from 'react'
import { PAGE_KEYS, UI } from '../lib/i18n'
import { ArrowDown, ArrowUp, ChevronDown, Eye, EyeOff, Trash2 } from '../components/icons'
import { Field, move } from './Fields'
import { SECTION_TYPES } from './schema'
import { useDraft } from './useDraft'

function Bar({ draft, path }) {
  return (
    <div className="sticky top-0 z-10 -mx-1 mb-6 flex flex-wrap items-center gap-2 border-b border-line bg-ink px-1 py-3">
      <button className="btn-line !px-4 !py-2" disabled={draft.busy} onClick={draft.save}>Save draft</button>
      <button className="btn-line !px-4 !py-2" disabled={draft.busy} onClick={() => draft.preview(path)}><Eye size={16} /> Preview</button>
      <button className="btn-gold !px-4 !py-2" disabled={draft.busy} onClick={draft.publish}>Publish</button>
      <button className="px-3 text-sm text-white/50" disabled={draft.busy} onClick={() => confirm('Discard all unpublished changes?') && draft.discard()}>Discard draft</button>
      <span role="status" className="text-sm text-gold">{draft.msg || (draft.dirty ? 'Unsaved changes' : '')}</span>
    </div>
  )
}

export function SectionsEditor({ docKey, title, only }) {
  const draft = useDraft(docKey)
  const [open, setOpen] = useState(null)
  const [type, setType] = useState('text')
  if (!draft.data) return <p>{draft.msg || 'Loading…'}</p>
  const all = draft.data.sections || []
  const setAll = (fn) => draft.update((d) => ({ ...d, sections: fn(d.sections || []) }))
  const patch = (id, p) => setAll((s) => s.map((x) => (x.id === id ? { ...x, ...p(x) } : x)))
  const sections = only ? all.filter((s) => s.type === only) : all
  const add = (t) => { const id = crypto.randomUUID(); setAll((s) => [...s, { id, type: t, visible: true, data: {} }]); setOpen(id) }
  return (
    <div className="max-w-3xl">
      <h1 className="h-display mb-3 text-3xl">{title}</h1>
      <Bar draft={draft} path={docKey === 'about' ? '/about' : '/'} />
      {only && !sections.length && <button className="btn-gold" onClick={() => add(only)}>Add {SECTION_TYPES[only].label} section</button>}
      <ul className="space-y-3">
        {sections.map((s) => {
          const def = SECTION_TYPES[s.type]
          if (!def) return null
          const i = all.indexOf(s)
          const expanded = only || open === s.id
          return (
            <li key={s.id} className="card">
              <div className="flex items-center gap-2 p-3">
                {!only && (
                  <div className="flex flex-col text-white/40">
                    <button aria-label="Move up" onClick={() => setAll((x) => move(x, i, -1))}><ArrowUp size={15} /></button>
                    <button aria-label="Move down" onClick={() => setAll((x) => move(x, i, 1))}><ArrowDown size={15} /></button>
                  </div>
                )}
                <button className="flex min-w-0 flex-1 items-center gap-2 text-start" onClick={() => setOpen(expanded ? null : s.id)} aria-expanded={!!expanded}>
                  <ChevronDown size={16} className={expanded ? 'rotate-180' : ''} />
                  <span className="font-semibold">{def.label}</span>
                  <span className="truncate text-sm text-white/40">{s.data?.title?.en}</span>
                </button>
                <button aria-label={s.visible === false ? 'Show section' : 'Hide section'} className={`p-2 ${s.visible === false ? 'text-white/30' : 'text-emerald-300'}`}
                  onClick={() => patch(s.id, (x) => ({ visible: x.visible === false }))}>{s.visible === false ? <EyeOff size={17} /> : <Eye size={17} />}</button>
                {!only && <button aria-label="Remove section" className="p-2 text-red-300" onClick={() => confirm(`Remove the "${def.label}" section? Items in its collection are not deleted.`) && setAll((x) => x.filter((y) => y.id !== s.id))}><Trash2 size={17} /></button>}
              </div>
              {expanded && (
                <div className="space-y-5 border-t border-line p-4">
                  {def.fields.map((f) => <Field key={f.name} field={f} value={s.data?.[f.name]} onChange={(v) => patch(s.id, (x) => ({ data: { ...x.data, [f.name]: v } }))} />)}
                </div>
              )}
            </li>
          )
        })}
      </ul>
      {!only && (
        <div className="mt-5 flex gap-2">
          <select className="input max-w-xs" aria-label="Section type" value={type} onChange={(e) => setType(e.target.value)}>
            {Object.entries(SECTION_TYPES).map(([k, v]) => <option key={k} value={k}>{v.label}</option>)}
          </select>
          <button className="btn-line" onClick={() => add(type)}>Add section</button>
        </div>
      )}
    </div>
  )
}

const f = (name, label, type = 'text', extra) => ({ name, label, type, ...extra })
const PAGE_LABEL = (k) => UI[`nav_${k}`][0]

// path is "contact.phone"-style inside the settings document.
function useBind(draft) {
  return (path, field) => {
    const keys = path.split('.')
    const value = keys.reduce((o, k) => o?.[k], draft.data)
    const set = (o, [k, ...rest], v) => ({ ...o, [k]: rest.length ? set(o?.[k] || {}, rest, v) : v })
    return <Field key={path} field={field} value={value} onChange={(v) => draft.update((d) => set(d, keys, v))} />
  }
}

const Group = ({ title, children, closed }) => (
  <details className="card p-5" open={!closed}><summary className="h-display cursor-pointer text-xl">{title}</summary><div className="mt-5 space-y-5">{children}</div></details>
)

export function SettingsEditor({ kind }) {
  const draft = useDraft('settings')
  const bind = useBind(draft)
  const [search, setSearch] = useState('')
  if (!draft.data) return <p>{draft.msg || 'Loading…'}</p>
  const title = { contact: 'Contact Information', seo: 'SEO Settings', site: 'Website Settings' }[kind]
  return (
    <div className="max-w-3xl">
      <h1 className="h-display mb-3 text-3xl">{title}</h1>
      <Bar draft={draft} path={kind === 'contact' ? '/contact' : '/'} />
      <div className="space-y-4">
        {kind === 'contact' && <>
          <Group title="General contact">
            {bind('contact.phone', f('phone', 'Phone', 'tel'))}
            {bind('contact.whatsapp', f('whatsapp', 'WhatsApp', 'tel', { hint: 'With country code' }))}
            {bind('contact.email', f('email', 'Email', 'email'))}
          </Group>
          <Group title="Company legal information">
            {bind('company.address', f('address', 'Registered address', 'i18n'))}
            {bind('company.rc', f('rc', 'RC', 'i18n'))}
            {bind('company.ice', f('ice', 'ICE'))}
            {bind('company.legal', f('legal', 'Legal structure', 'i18n'))}
          </Group>
        </>}
        {kind === 'seo' && <>
          <Group title="Whole website">
            {bind('seo.title', f('t', 'Home page title', 'i18n'))}
            {bind('seo.description', f('d', 'Default description', 'i18ntext'))}
            {bind('seo.image', f('i', 'Social sharing image', 'image'))}
          </Group>
          {PAGE_KEYS.slice(1).map((k) => (
            <Group key={k} title={PAGE_LABEL(k)} closed>
              {bind(`pages.${k}.seoTitle`, f('t', 'SEO title', 'i18n'))}
              {bind(`pages.${k}.seoDescription`, f('d', 'SEO description', 'i18ntext'))}
            </Group>
          ))}
        </>}
        {kind === 'site' && <>
          <Group title="Identity">
            {bind('siteName', f('n', 'Site name'))}
            {bind('logo', f('l', 'Logo', 'image'))}
            {bind('defaultLang', f('d', 'Default language', 'select', { options: [['en', 'English'], ['fr', 'Français'], ['ar', 'العربية']] }))}
            {bind('footerText', f('f', 'Footer text', 'i18ntext'))}
          </Group>
          {PAGE_KEYS.slice(1).map((k) => (
            <Group key={k} title={`Page: ${PAGE_LABEL(k)}`} closed>
              {bind(`pages.${k}.title`, f('t', 'Page title', 'i18n'))}
              {bind(`pages.${k}.subtitle`, f('s', 'Introduction', 'i18ntext'))}
              {bind(`pages.${k}.image`, f('i', 'Header background', 'image'))}
              {bind(`pages.${k}.hidden`, f('h', 'Hide from menus', 'checkbox'))}
            </Group>
          ))}
          <Group title="All menu, button and label texts" closed>
            <p className="text-xs text-white/40">Leave empty to keep the default wording shown in grey.</p>
            <input className="input" placeholder="Search a text…" aria-label="Search texts" value={search} onChange={(e) => setSearch(e.target.value)} />
            {Object.entries(UI).filter(([k, v]) => `${k} ${v.join(' ')}`.toLowerCase().includes(search.toLowerCase())).map(([k, v]) =>
              bind(`texts.${k}`, f(k, v[0], 'i18n', { placeholder: { en: v[0], fr: v[1], ar: v[2] } })))}
          </Group>
        </>}
      </div>
    </div>
  )
}

