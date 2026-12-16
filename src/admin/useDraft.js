import { useCallback, useEffect, useState } from 'react'
import { supabase } from '../lib/supabase'

// Draft / preview / publish workflow for one document (homepage, about, settings).
export function useDraft(key) {
  const [data, setData] = useState(null)
  const [dirty, setDirty] = useState(false)
  const [busy, setBusy] = useState(false)
  const [msg, setMsg] = useState('')

  const load = useCallback(async () => {
    const res = await supabase.from('document_drafts').select('data').eq('key', key).maybeSingle()
    if (res.error) return setMsg(res.error.message)
    setData(res.data?.data || {}); setDirty(false)
  }, [key])
  useEffect(() => { setData(null); setMsg(''); load() }, [load])
  useEffect(() => {
    if (!dirty) return
    const warn = (e) => e.preventDefault()
    window.addEventListener('beforeunload', warn)
    return () => window.removeEventListener('beforeunload', warn)
  }, [dirty])

  const update = (fn) => { setData((d) => fn(d)); setDirty(true); setMsg('') }
  const persist = async () => {
    const { error } = await supabase.from('document_drafts').upsert({ key, data, updated_at: new Date().toISOString() })
    if (error) throw error
    setDirty(false)
  }
  const run = async (fn, ok) => {
    setBusy(true); setMsg('')
    try { await fn(); setMsg(ok); return true } catch (e) { setMsg(`Error: ${e.message}`); return false } finally { setBusy(false) }
  }
  return {
    data, update, dirty, busy, msg,
    save: () => run(persist, 'Draft saved. Not public yet.'),
    preview: async (path) => {
      const tab = window.open('', '_blank')
      if (await run(persist, 'Preview opened in a new tab.')) tab ? (tab.location = `${path}?preview=1`) : (window.location = `${path}?preview=1`)
      else tab?.close()
    },
    publish: () => run(async () => {
      await persist()
      const { error } = await supabase.rpc('publish_document', { doc_key: key })
      if (error) throw error
    }, 'Published. The public website is updated.'),
    discard: () => run(async () => {
      const res = await supabase.from('documents').select('data').eq('key', key).single()
      if (res.error) throw res.error
      const { error } = await supabase.from('document_drafts').upsert({ key, data: res.data.data })
      if (error) throw error
      await load()
    }, 'Draft reset to the published version.'),
  }
}
