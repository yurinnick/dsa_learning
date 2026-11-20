import type { ReactNode } from 'react'

/** Numbered section heading used by lessons that author their own explainer. */
export function ExplainHead({ eyebrow, title, children }: { eyebrow: string; title: string; children?: ReactNode }) {
  return (
    <div className="explain-head">
      <div className="eyebrow">{eyebrow}</div>
      <h2>{title}</h2>
      {children && <p>{children}</p>}
    </div>
  )
}

export function ExplainCard({ title, tone, wide, children }: { title: string; tone?: 'tint' | 'warn'; wide?: boolean; children: ReactNode }) {
  const cls = `explain-card${tone ? ` explain-card--${tone}` : ''}${wide ? ' explain-card--wide' : ''}`
  return (
    <div className={cls}>
      <h3>{title}</h3>
      {children}
    </div>
  )
}
