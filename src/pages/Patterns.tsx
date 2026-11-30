import { Link } from 'react-router-dom'
import { Page } from '../components/Layout'
import { usePageMeta } from '../components/usePageMeta'
import { patterns, kindClass, patternLink } from '../data/patterns'

export function Patterns() {
  usePageMeta({ title: 'Patterns', description: 'Learn the signals in a problem statement that point to the technique: binary search, two pointers, sliding window, BFS, heaps and more.' })
  return (
    <Page>
      <section className="dots">
        <div className="wrap hero hero--short">
          <div className="eyebrow">PATTERN RECOGNITION</div>
          <h1 className="display h-lg" style={{ maxWidth: 780 }}>Spot the pattern before you start coding.</h1>
          <p className="lead" style={{ maxWidth: 640 }}>Most interview problems announce their technique in the first two sentences. Learn the signals, then open the lesson that shows the technique running.</p>
        </div>
      </section>
      <section aria-label="Patterns" className="wrap patterns">
        <div className="grid grid--patterns">
          {patterns.map((p) => (
            <article className="pattern" key={p.technique}>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                <span className="label">YOU SEE</span>
                <h2>{p.signal}</h2>
              </div>
              <div className="pattern-strip">
                <div className="cells">
                  {p.strip.cells.map((t, j) => <div key={j} className={`cell ${kindClass[p.strip.kinds[j]]}`}>{t}</div>)}
                </div>
                <small>{p.strip.cap}</small>
              </div>
              <div className="pattern-tags">
                <span className="chip chip--blue">{p.technique}</span>
                <span className="chip chip--soft">{p.cost}</span>
              </div>
              <p>{p.how}</p>
              <div className="pattern-try">
                <span className="label">TRY</span>
                <a href={patternLink(p.a[1])} target="_blank" rel="noreferrer">{p.a[0]}</a>
                <a href={patternLink(p.b[1])} target="_blank" rel="noreferrer">{p.b[0]}</a>
              </div>
              <Link className="open" to={p.lesson}>Open the {p.technique} topic</Link>
            </article>
          ))}
        </div>
      </section>
    </Page>
  )
}
