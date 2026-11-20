import { Route, Routes } from 'react-router-dom'
import { ScrollToHash } from './components/Layout'
import { Home } from './pages/Home'
import { Patterns } from './pages/Patterns'
import { BinarySearchLesson } from './lessons/binarySearch/BinarySearchLesson'
import { GraphLesson } from './lessons/graphs/GraphLesson'

export default function App() {
  return (
    <>
      <ScrollToHash />
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/patterns" element={<Patterns />} />
        <Route path="/topics/binary-search" element={<BinarySearchLesson />} />
        <Route path="/topics/graphs" element={<GraphLesson />} />
        <Route path="*" element={<Home />} />
      </Routes>
    </>
  )
}
