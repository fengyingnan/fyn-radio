import { lazy, Suspense } from 'react'
import { BrowserRouter, Route, Routes } from 'react-router'
import { PageShell } from './components/layout/PageShell'
import { routerBasename } from './lib/publicUrl'
const About = lazy(() => import('./pages/About').then(module => ({ default: module.About })))
import { Home } from './pages/Home'
const NotFound = lazy(() => import('./pages/NotFound').then(module => ({ default: module.NotFound })))
const ProjectDetail = lazy(() => import('./pages/ProjectDetail').then(module => ({ default: module.ProjectDetail })))
const Records = lazy(() => import('./pages/Records').then(module => ({ default: module.Records })))

export default function App() {
  return (
    <BrowserRouter basename={routerBasename()}>
      <Routes>
        <Route element={<PageShell />}>
          <Route index element={<Home />} />
          <Route path="records" element={<Suspense fallback={null}><Records /></Suspense>} />
          <Route path="project/:slug" element={<Suspense fallback={null}><ProjectDetail /></Suspense>} />
          <Route path="about" element={<Suspense fallback={null}><About /></Suspense>} />
          <Route path="*" element={<Suspense fallback={null}><NotFound /></Suspense>} />
        </Route>
      </Routes>
    </BrowserRouter>
  )
}
