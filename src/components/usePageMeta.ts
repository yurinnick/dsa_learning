import { useEffect } from 'react'

const DEFAULT_TITLE = 'Stepwise: learn DSA by watching it run'
const DEFAULT_DESCRIPTION = 'Step through data structures and algorithms one move at a time, then practice with LeetCode problems that use exactly what you watched.'

function setMeta(name: string, content: string | null) {
  let el = document.head.querySelector<HTMLMetaElement>(`meta[name="${name}"]`)
  if (content === null) { el?.remove(); return }
  if (!el) {
    el = document.createElement('meta')
    el.name = name
    document.head.append(el)
  }
  el.content = content
}

/** Sets the tab title and description for the current route; `noindex` keeps error pages out of search. */
export function usePageMeta({ title, description, noindex }: { title?: string; description?: string; noindex?: boolean }) {
  useEffect(() => {
    document.title = title ? `${title} · Stepwise` : DEFAULT_TITLE
    setMeta('description', description ?? DEFAULT_DESCRIPTION)
    setMeta('robots', noindex ? 'noindex' : null)
  }, [title, description, noindex])
}
