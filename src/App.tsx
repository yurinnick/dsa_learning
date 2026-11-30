import { lazy, Suspense } from 'react'
import { Route, Routes, useParams } from 'react-router-dom'
import { ScrollToHash } from './components/Layout'
import { Home } from './pages/Home'
import { Patterns } from './pages/Patterns'
import { NotFound } from './pages/NotFound'
import { TraceLesson } from './lessons/TraceLesson'
import { getLesson } from './lessons/registry'
import { categoryBySlug } from './data/curriculumView'

const KitGallery = import.meta.env.DEV ? lazy(() => import('./pages/KitGallery')) : null

function Topic() {
  const { slug = '' } = useParams()
  const category = categoryBySlug(slug)
  return category ? <TraceLesson category={category} def={getLesson(slug)} /> : <NotFound />
}

export default function App() {
  return (
    <>
      <ScrollToHash />
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/patterns" element={<Patterns />} />
        <Route path="/topics/:slug" element={<Topic />} />
        {KitGallery && <Route path="/__kits" element={<Suspense fallback={null}><KitGallery /></Suspense>} />}
        <Route path="*" element={<NotFound />} />
      </Routes>
    </>
  )
}
