import { BrowserRouter, Route, Routes } from 'react-router'
import { PageShell } from './components/layout/PageShell'
import { routerBasename } from './lib/publicUrl'
import { About } from './pages/About'
import { Home } from './pages/Home'
import { NotFound } from './pages/NotFound'
import { ProjectDetail } from './pages/ProjectDetail'
import { Records } from './pages/Records'

export default function App() {
  return (
    <BrowserRouter basename={routerBasename()}>
      <Routes>
        <Route element={<PageShell />}>
          <Route index element={<Home />} />
          <Route path="records" element={<Records />} />
          <Route path="project/:slug" element={<ProjectDetail />} />
          <Route path="about" element={<About />} />
          <Route path="*" element={<NotFound />} />
        </Route>
      </Routes>
    </BrowserRouter>
  )
}
