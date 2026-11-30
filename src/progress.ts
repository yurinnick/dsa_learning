/** The lesson the learner was last partway through, kept in localStorage so Home can offer "Resume". */
export interface Resume { slug: string; step: number; total: number }

const KEY = 'stepwise:resume'

export function parseResume(raw: string | null): Resume | null {
  if (!raw) return null
  try {
    const v = JSON.parse(raw)
    if (typeof v?.slug === 'string' && Number.isInteger(v.step) && Number.isInteger(v.total) && v.total > 1 && v.step > 0 && v.step < v.total - 1) {
      return { slug: v.slug, step: v.step, total: v.total }
    }
  } catch { /* corrupt value: treat as none */ }
  return null
}

// Storage can throw (private windows, blocked site data), so every access is wrapped and the app works without it.
export function loadResume(): Resume | null {
  try { return parseResume(localStorage.getItem(KEY)) } catch { return null }
}

export function saveResume(r: Resume) {
  try { localStorage.setItem(KEY, JSON.stringify(r)) } catch { /* ignore */ }
}

/** Forgets the saved position, but only if it belongs to `slug`. */
export function clearResume(slug: string) {
  try {
    if (loadResume()?.slug === slug) localStorage.removeItem(KEY)
  } catch { /* ignore */ }
}
