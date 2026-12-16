// Offline backend for `npm run local`: data in local-data/db.json, images in local-data/uploads.
// No passwords: it listens on this computer only. Never deploy this file.
import express from 'express'
import fs from 'node:fs'
import path from 'node:path'
import { randomUUID } from 'node:crypto'
import { fileURLToPath } from 'node:url'

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const dir = path.join(root, 'local-data')
const uploads = path.join(dir, 'uploads')
const dbFile = path.join(dir, 'db.json')
fs.mkdirSync(uploads, { recursive: true })
if (!fs.existsSync(dbFile)) fs.copyFileSync(path.join(root, 'local', 'seed.json'), dbFile)
const db = JSON.parse(fs.readFileSync(dbFile, 'utf8'))
const save = () => { fs.writeFileSync(`${dbFile}.tmp`, JSON.stringify(db, null, 1)); fs.renameSync(`${dbFile}.tmp`, dbFile) }

const matches = (row, filters) => filters.every(([c, op, v]) =>
  op === 'eq' ? row[c] === v : op === 'neq' ? row[c] !== v : v.includes(row[c]))
const compare = (orders) => (a, b) => {
  for (const [c, asc] of orders) {
    const x = a[c] ?? '', y = b[c] ?? ''
    if (x !== y) return (x > y ? 1 : -1) * (asc ? 1 : -1)
  }
  return 0
}

function query({ table, op, filters = [], orders = [], values, single }) {
  if (!Object.hasOwn(db, table)) throw new Error(`Unknown table ${table}`)
  const now = new Date().toISOString()
  const make = (v) => ({ id: randomUUID(), created_at: now, updated_at: now, ...(table === 'contact_messages' && { handled: false }), ...v })
  let rows
  if (op === 'select') rows = db[table].filter((r) => matches(r, filters)).sort(compare(orders))
  else {
    if (op === 'insert') { rows = [make(values)]; db[table].push(...rows) }
    else if (op === 'upsert') {
      const old = db[table].find((r) => r.key === values.key)
      if (old) Object.assign(old, values); else db[table].push({ ...values })
      rows = [old || values]
    } else if (op === 'update') {
      rows = db[table].filter((r) => matches(r, filters))
      rows.forEach((r) => Object.assign(r, values, { updated_at: now }))
    } else if (op === 'delete') {
      rows = db[table].filter((r) => matches(r, filters))
      db[table] = db[table].filter((r) => !rows.includes(r))
      if (table === 'branches') for (const list of Object.values(db)) for (const r of list) if (rows.some((b) => b.id === r.branch_id)) r.branch_id = null
    } else throw new Error('Unknown operation')
    save()
  }
  return single ? rows[0] || null : rows
}

const app = express()
app.disable('x-powered-by')
// Reject other host names (DNS rebinding); writes also need a header other sites cannot send.
app.use((req, res, next) => (/^(localhost|127\.0\.0\.1)(:\d+)?$/.test(req.headers.host || '') ? next() : res.sendStatus(403)))
app.use('/local/files', express.static(uploads))
app.use('/local', (req, res, next) => (req.headers['x-juby-local'] === '1' ? next() : res.sendStatus(403)))
app.use(express.json({ limit: '5mb' }))

const reply = (fn) => (req, res) => {
  try { res.json({ data: fn(req) ?? null, error: null }) } catch (e) { res.json({ data: null, error: { message: e.message } }) }
}
const filePath = (p) => {
  const full = path.resolve(uploads, String(p))
  if (!full.startsWith(uploads + path.sep)) throw new Error('Bad path')
  return full
}

app.post('/local/query', reply((req) => query(req.body)))
app.post('/local/rpc/is_admin', reply(() => true))
app.post('/local/rpc/publish_document', reply((req) => {
  const draft = db.document_drafts.find((d) => d.key === req.body.doc_key)
  if (draft) query({ table: 'documents', op: 'upsert', values: structuredClone(draft) })
}))
app.post('/local/rpc/media_refs', reply(({ body: { old_url, new_url } }) => {
  let total = 0
  for (const [table, rows] of Object.entries(db)) {
    if (table === 'media' || !old_url) continue
    rows.forEach((row, i) => {
      const text = JSON.stringify(row)
      if (!text.includes(old_url)) return
      total++
      if (new_url) rows[i] = JSON.parse(text.split(old_url).join(new_url))
    })
  }
  if (new_url) save()
  return total
}))
app.post('/local/upload', express.raw({ type: ['image/jpeg', 'image/png', 'image/webp'], limit: '10mb' }), reply((req) => {
  if (!Buffer.isBuffer(req.body) || !req.body.length) throw new Error('Only JPG, PNG or WEBP images')
  const file = filePath(req.query.path)
  if (!/\.(jpg|png|webp)$/.test(file)) throw new Error('Bad file type')
  fs.mkdirSync(path.dirname(file), { recursive: true })
  fs.writeFileSync(file, req.body)
}))
app.post('/local/remove', reply((req) => { for (const p of req.body.paths || []) fs.rmSync(filePath(p), { force: true }) }))

app.post('/api/contact', (req, res) => {
  const b = req.body || {}
  if (!b.name || !b.message || (!b.email && !b.phone)) return res.status(400).json({ error: 'missing_fields' })
  query({ table: 'contact_messages', op: 'insert', values: { name: b.name, email: b.email, phone: b.phone, message: b.message } })
  res.json({ ok: true })
})

app.listen(3001, '127.0.0.1', () => console.log('Local data server ready (local-data/db.json)'))
