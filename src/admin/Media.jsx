import { useCallback, useEffect, useState } from 'react'
import Cropper from 'react-easy-crop'
import 'react-easy-crop/react-easy-crop.css'
import { supabase } from '../lib/supabase'
import { Crop, RefreshCw, Trash2, Upload, X } from '../components/icons'
import { cropImage, removeMedia, replaceEverywhere, uploadFile } from './media'

const FileButton = ({ onFiles, multiple, children, className = 'btn-line !px-4 !py-2', label }) => (
  <label className={`cursor-pointer ${className}`} aria-label={label}>
    {children}
    <input type="file" className="sr-only" accept="image/jpeg,image/png,image/webp" multiple={multiple}
      onChange={(e) => { const f = [...e.target.files]; e.target.value = ''; if (f.length) onFiles(f) }} />
  </label>
)

function CropModal({ item, onClose, onDone }) {
  const [crop, setCrop] = useState({ x: 0, y: 0 })
  const [zoom, setZoom] = useState(1)
  const [aspect, setAspect] = useState(4 / 3)
  const [area, setArea] = useState(null)
  const [busy, setBusy] = useState(false)
  const [err, setErr] = useState('')
  const save = async (replace) => {
    setBusy(true); setErr('')
    try {
      const made = await cropImage(item, area)
      if (replace) await replaceEverywhere(item, made)
      onDone(made)
    } catch (e) { setErr(e.message); setBusy(false) }
  }
  return (
    <div className="fixed inset-0 z-[70] flex flex-col bg-black/95 p-4">
      <div className="relative flex-1"><Cropper image={item.url} crop={crop} zoom={zoom} aspect={aspect} onCropChange={setCrop} onZoomChange={setZoom} onCropComplete={(_, px) => setArea(px)} /></div>
      <div className="flex flex-wrap items-center justify-center gap-3 pt-4">
        {[['16:9', 16 / 9], ['4:3', 4 / 3], ['1:1', 1], ['4:5', 4 / 5]].map(([l, v]) => <button key={l} className={aspect === v ? 'btn-gold !px-4 !py-2' : 'btn-line !px-4 !py-2'} onClick={() => setAspect(v)}>{l}</button>)}
        <input type="range" aria-label="Zoom" min="1" max="3" step="0.01" value={zoom} onChange={(e) => setZoom(+e.target.value)} />
        <button className="btn-line !px-4 !py-2" disabled={busy || !area} onClick={() => save(false)}>Save as copy</button>
        <button className="btn-gold !px-4 !py-2" disabled={busy || !area} onClick={() => save(true)}>Crop and replace everywhere</button>
        <button className="btn !px-4 !py-2 text-white/70" onClick={onClose}>Cancel</button>
      </div>
      {err && <p className="pt-2 text-center text-red-300">{err}</p>}
    </div>
  )
}

export default function MediaLibrary({ onPick }) {
  const [items, setItems] = useState(null)
  const [busy, setBusy] = useState(false)
  const [msg, setMsg] = useState('')
  const [cropping, setCropping] = useState(null)
  const load = useCallback(() => supabase.from('media').select('*').order('created_at', { ascending: false }).then(({ data, error }) => { setItems(data || []); if (error) setMsg(error.message) }), [])
  useEffect(() => { load() }, [load])
  const run = async (fn) => {
    setBusy(true); setMsg('')
    try { await fn() } catch (e) { setMsg(e.message) }
    await load(); setBusy(false)
  }
  const upload = (files) => run(async () => {
    for (const f of files) {
      const made = await uploadFile(f)
      if (onPick && files.length === 1) return onPick(made)
    }
  })
  return (
    <div>
      <div className="mb-5 flex flex-wrap items-center gap-3">
        <FileButton multiple onFiles={upload} className="btn-gold"><Upload size={16} /> Upload images</FileButton>
        <span className="text-xs text-white/40">JPG, PNG, WEBP. Automatically resized and compressed.</span>
        {busy && <span className="text-sm text-gold">Working…</span>}
      </div>
      {msg && <p role="alert" className="mb-4 rounded-lg border border-red-400/40 bg-red-500/10 p-3 text-sm text-red-200">{msg}</p>}
      {items && !items.length && <p className="py-10 text-center text-white/40">No images yet.</p>}
      <div className="grid grid-cols-2 gap-3 md:grid-cols-4 xl:grid-cols-5">
        {(items || []).map((m) => (
          <figure key={m.id} className="card">
            <button type="button" className="block w-full" onClick={() => (onPick ? onPick(m) : window.open(m.url, '_blank', 'noopener'))}>
              <img src={m.url} alt={m.name} loading="lazy" className="aspect-square w-full bg-black object-cover" />
            </button>
            <figcaption className="p-2 text-xs text-white/50">
              <p className="truncate">{m.name}</p>
              <p>{m.width}×{m.height} · {Math.round((m.size || 0) / 1024)} KB</p>
              {!onPick && (
                <div className="mt-2 flex gap-1">
                  <button title="Crop" aria-label="Crop" className="p-1.5 hover:text-gold" onClick={() => setCropping(m)}><Crop size={16} /></button>
                  <FileButton label="Replace" className="p-1.5 hover:text-gold" onFiles={([f]) => run(async () => replaceEverywhere(m, await uploadFile(f)))}><RefreshCw size={16} /></FileButton>
                  <button title="Delete" aria-label="Delete" className="p-1.5 hover:text-red-300" onClick={() => confirm(`Delete "${m.name}" permanently?`) && run(() => removeMedia(m))}><Trash2 size={16} /></button>
                </div>
              )}
            </figcaption>
          </figure>
        ))}
      </div>
      {cropping && <CropModal item={cropping} onClose={() => setCropping(null)} onDone={() => { setCropping(null); load() }} />}
    </div>
  )
}

export function MediaPicker({ onPick, onClose }) {
  return (
    <div className="fixed inset-0 z-[65] overflow-y-auto bg-black/90 p-4 sm:p-10" role="dialog" aria-modal="true">
      <div className="mx-auto max-w-5xl rounded-2xl border border-line bg-ink p-6">
        <div className="mb-5 flex items-center justify-between"><h2 className="h-display text-2xl">Media library</h2><button type="button" aria-label="Close" onClick={onClose}><X /></button></div>
        <MediaLibrary onPick={onPick} />
      </div>
    </div>
  )
}
