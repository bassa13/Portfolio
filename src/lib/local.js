// Offline stand-in for the parts of supabase-js this app uses. Only active with `npm run local`.
const api = async (path, body, { headers, ...options } = {}) => {
  try {
    const token = sessionStorage.getItem('local-token')
    const res = await fetch(`/local/${path}`, { method: 'POST', body: JSON.stringify(body || {}), ...options, headers: { 'x-juby-local': '1', 'Content-Type': 'application/json', ...(token && { 'x-juby-token': token }), ...headers } })
    return await res.json()
  } catch {
    return { data: null, error: { message: 'Local server is not running' } }
  }
}

function from(table) {
  const q = { table, op: 'select', filters: [], orders: [] }
  const builder = {
    select() { return builder },
    insert(values) { q.op = 'insert'; q.values = values; return builder },
    update(values) { q.op = 'update'; q.values = values; return builder },
    upsert(values) { q.op = 'upsert'; q.values = values; return builder },
    delete() { q.op = 'delete'; return builder },
    eq(c, v) { q.filters.push([c, 'eq', v]); return builder },
    neq(c, v) { q.filters.push([c, 'neq', v]); return builder },
    in(c, v) { q.filters.push([c, 'in', v]); return builder },
    order(c, o) { q.orders.push([c, o?.ascending !== false]); return builder },
    single() { q.single = true; return builder },
    maybeSingle() { q.single = true; return builder },
    then(resolve, reject) { return api('query', q).then(resolve, reject) },
  }
  return builder
}

const listeners = new Set()
const session = () => (sessionStorage.getItem('local-admin') ? { user: { id: 'local', email: 'local mode' } } : null)
const emit = () => listeners.forEach((fn) => fn('change', session()))

export const localClient = {
  from,
  rpc: (name, args) => api(`rpc/${name}`, args),
  storage: {
    from: () => ({
      upload: (path, blob) => api(`upload?path=${encodeURIComponent(path)}`, null, { headers: { 'Content-Type': blob.type }, body: blob }),
      getPublicUrl: (path) => ({ data: { publicUrl: `/local/files/${path}` } }),
      remove: (paths) => api('remove', { paths }),
    }),
  },
  auth: {
    needsPassword: async () => !!(await api('auth-info')).password,
    signInWithPassword: async ({ email, password } = {}) => {
      if (password !== undefined) {
        const { token, error } = await api('login', { email, password })
        if (!token) return { error: error || { message: 'Sign-in failed' } }
        sessionStorage.setItem('local-token', token)
      }
      sessionStorage.setItem('local-admin', '1'); emit(); return { error: null }
    },
    signOut: async () => { await api('logout'); sessionStorage.removeItem('local-token'); sessionStorage.removeItem('local-admin'); emit(); return { error: null } },
    onAuthStateChange(fn) {
      listeners.add(fn)
      setTimeout(() => fn('initial', session()), 0)
      return { data: { subscription: { unsubscribe: () => listeners.delete(fn) } } }
    },
  },
  channel: () => { const c = { on: () => c, subscribe: () => c }; return c },
  removeChannel: () => {},
}
