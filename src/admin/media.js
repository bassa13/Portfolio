import { supabase } from '../lib/supabase'

const TYPES = ['image/jpeg', 'image/png', 'image/webp']

export function loadImage(src) {
  return new Promise((resolve, reject) => {
    const img = new Image()
    img.crossOrigin = 'anonymous'
    img.onload = () => resolve(img)
    img.onerror = () => reject(new Error('Image could not be read'))
    img.src = src
  })
}

// Downscale to max 2000px and re-encode as WebP (browsers without WebP encoding fall back to PNG/JPEG).
async function render(img, area, fallback) {
  const a = area || { x: 0, y: 0, width: img.naturalWidth, height: img.naturalHeight }
  const scale = Math.min(1, 2000 / Math.max(a.width, a.height))
  const canvas = document.createElement('canvas')
  canvas.width = Math.round(a.width * scale)
  canvas.height = Math.round(a.height * scale)
  canvas.getContext('2d').drawImage(img, a.x, a.y, a.width, a.height, 0, 0, canvas.width, canvas.height)
  const toBlob = (type, q) => new Promise((r) => canvas.toBlob(r, type, q))
  let blob = await toBlob('image/webp', 0.82)
  if (!blob || blob.type !== 'image/webp') blob = await toBlob(fallback === 'image/jpeg' ? 'image/jpeg' : 'image/png', 0.85)
  return { blob, width: canvas.width, height: canvas.height }
}

async function store(blob, width, height, name) {
  const path = `${new Date().getFullYear()}/${crypto.randomUUID()}.${blob.type.split('/')[1].replace('jpeg', 'jpg')}`
  const up = await supabase.storage.from('media').upload(path, blob, { contentType: blob.type, cacheControl: '31536000' })
  if (up.error) throw up.error
  const url = supabase.storage.from('media').getPublicUrl(path).data.publicUrl
  const { data, error } = await supabase.from('media').insert({ path, url, name, size: blob.size, width, height }).select().single()
  if (error) { await supabase.storage.from('media').remove([path]); throw error }
  return data
}

export async function uploadFile(file) {
  if (!TYPES.includes(file.type)) throw new Error(`${file.name}: only JPG, PNG or WEBP are allowed`)
  if (file.size > 25 * 1024 * 1024) throw new Error(`${file.name}: file is larger than 25 MB`)
  const src = URL.createObjectURL(file)
  try {
    const { blob, width, height } = await render(await loadImage(src), null, file.type)
    return await store(blob, width, height, file.name)
  } finally { URL.revokeObjectURL(src) }
}

export async function cropImage(item, area) {
  const { blob, width, height } = await render(await loadImage(item.url), area)
  return store(blob, width, height, `cropped-${item.name}`)
}

export async function usage(url) {
  const { data, error } = await supabase.rpc('media_refs', { old_url: url })
  if (error) throw error
  return data
}

// Points every page that used the old image at the new one, then removes the old file.
export async function replaceEverywhere(oldItem, newItem) {
  const { error } = await supabase.rpc('media_refs', { old_url: oldItem.url, new_url: newItem.url })
  if (error) throw error
  await removeMedia(oldItem, true)
}

export async function removeMedia(item, skipCheck) {
  if (!skipCheck) {
    const n = await usage(item.url)
    if (n > 0) throw new Error(`This image is still used in ${n} place(s). Use "Replace", or remove it from those items first.`)
  }
  const del = await supabase.storage.from('media').remove([item.path])
  if (del.error) throw del.error
  const { error } = await supabase.from('media').delete().eq('id', item.id)
  if (error) throw error
}
