import { lazy, Suspense, useEffect } from 'react'
import { Route, Routes, useLocation } from 'react-router-dom'
import { configured } from './lib/supabase'
import { SiteProvider } from './lib/site'
import Layout from './components/Layout'
import * as P from './pages'

const AdminApp = lazy(() => import('./admin/AdminApp'))

function Setup() {
  return (
    <div className="felt grid min-h-screen place-items-center p-8 text-center">
      <div className="max-w-md">
        <h1 className="h-display text-4xl">JUBY CLUB</h1>
        <p className="mt-4 text-white/60">Supabase is not configured. Copy <code>.env.example</code> to <code>.env</code>, add your project URL and anon key, then restart.</p>
      </div>
    </div>
  )
}

export default function App() {
  const { pathname } = useLocation()
  useEffect(() => { window.scrollTo(0, 0) }, [pathname])
  if (!configured) return <Setup />
  return (
    <Suspense fallback={null}>
      <Routes>
        <Route path="/admin/*" element={<AdminApp />} />
        <Route element={<SiteProvider><Layout /></SiteProvider>}>
          <Route index element={<P.Home />} />
          <Route path="about" element={<P.About />} />
          <Route path="branches" element={<P.Branches />} />
          <Route path="branches/:id" element={<P.BranchDetail />} />
          <Route path="founders" element={<P.Founders />} />
          <Route path="team" element={<P.Team />} />
          <Route path="partners" element={<P.Partners />} />
          <Route path="tournaments" element={<P.Tournaments />} />
          <Route path="tournaments/:id" element={<P.TournamentDetail />} />
          <Route path="events" element={<P.Events />} />
          <Route path="events/:id" element={<P.ProgramDetail table="events" />} />
          <Route path="programs" element={<P.Programs />} />
          <Route path="programs/:id" element={<P.ProgramDetail table="programs" />} />
          <Route path="facilities" element={<P.Facilities />} />
          <Route path="contact" element={<P.Contact />} />
          <Route path="*" element={<P.NotFound />} />
        </Route>
      </Routes>
    </Suspense>
  )
}
