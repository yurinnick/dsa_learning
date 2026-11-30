import { useEffect, useRef, useState } from 'react'

type Item = { id: string; label: string }

/** Sticky in-page section nav. Sections opt in with `data-nav="Label"` and an id. */
export function LessonNav({ scope }: { scope: string }) {
  const [items, setItems] = useState<Item[]>([])
  const [active, setActive] = useState('')
  const ref = useRef<HTMLElement>(null)

  useEffect(() => {
    const found = [...document.querySelectorAll<HTMLElement>('[data-nav]')].map((el) => ({ id: el.id, label: el.dataset.nav! }))
    setItems(found)
    setActive(found[0]?.id ?? '')
  }, [scope])

  useEffect(() => {
    if (!items.length || typeof IntersectionObserver === 'undefined') return
    const visible = new Set<string>()
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) (e.isIntersecting ? visible.add(e.target.id) : visible.delete(e.target.id))
        const first = items.find((i) => visible.has(i.id))
        if (first) setActive(first.id)
      },
      { rootMargin: '-80px 0px -55% 0px' },
    )
    for (const i of items) { const el = document.getElementById(i.id); if (el) io.observe(el) }
    return () => io.disconnect()
  }, [items])

  const shown = items.length >= 2
  useEffect(() => {
    const el = ref.current
    if (!el) return
    const root = document.documentElement
    const set = () => root.style.setProperty('--lesson-nav-h', `${el.offsetHeight}px`)
    set()
    const ro = typeof ResizeObserver === 'undefined' ? undefined : new ResizeObserver(set)
    ro?.observe(el)
    return () => { ro?.disconnect(); root.style.setProperty('--lesson-nav-h', '0px') }
  }, [shown])

  if (!shown) return null
  return (
    <nav ref={ref} aria-label="On this page" className="lesson-sections">
      <ul>
        {items.map((i) => (
          <li key={i.id}>
            <a
              href={`#${i.id}`}
              aria-current={i.id === active ? 'true' : undefined}
              onClick={(e) => {
                e.preventDefault()
                document.getElementById(i.id)?.scrollIntoView({ block: 'start' })
                history.replaceState(null, '', `#${i.id}`)
              }}
            >
              {i.label}
            </a>
          </li>
        ))}
      </ul>
    </nav>
  )
}

/** "Skip to the visualizer": only rendered when the page has a #run section. */
export function SkipToViz({ scope }: { scope: string }) {
  const [has, setHas] = useState(false)
  useEffect(() => setHas(!!document.getElementById('run')), [scope])
  if (!has) return null
  return (
    <nav aria-label="Skip links" className="skip-links"><a
      className="skip-viz"
      href="#run"
      onClick={(e) => {
        e.preventDefault()
        const el = document.getElementById('run')
        el?.scrollIntoView({ block: 'start' })
        el?.focus({ preventScroll: true })
      }}
    >
      Skip to the visualizer
    </a></nav>
  )
}
