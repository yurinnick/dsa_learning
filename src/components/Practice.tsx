import type { Problem } from '../data/problems'
import { lc } from '../data/problems'

const levelClass = { Easy: 'level--easy', Medium: 'level--med', Hard: 'level--hard' } as const

export function Practice({ blurb, problems }: { blurb: string; problems: Problem[] }) {
  return (
    <section aria-label="Practice problems" className="practice">
      <div className="head">
        <h2>Practice on LeetCode</h2>
        <p>{blurb}</p>
      </div>
      <div className="problems">
        {problems.map((p) => (
          <a key={p.no} className="problem-row" href={lc(p.slug)} target="_blank" rel="noreferrer">
            <span className="no">{p.no}</span>
            <span className="nm">{p.name}</span>
            <span className="idea">{p.idea}</span>
            <span className={`level ${levelClass[p.level]}`}>{p.level}</span>
          </a>
        ))}
      </div>
    </section>
  )
}
