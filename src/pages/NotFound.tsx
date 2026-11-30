import { Link } from 'react-router-dom'
import { Page } from '../components/Layout'
import { usePageMeta } from '../components/usePageMeta'

const LINKS = [
  { to: '/', name: 'Home', line: 'The full path from arrays to dynamic programming' },
  { to: '/topics/binary-search', name: 'Binary Search', line: 'Lesson with a step-by-step trace' },
  { to: '/topics/graph-traversal', name: 'Graphs: BFS and DFS', line: 'Lesson with a step-by-step trace' },
  { to: '/patterns', name: 'Patterns', line: "Match a problem's wording to a technique" },
]

const CELLS = [1, 3, 5, 7, 9, 11, 13]

export function NotFound() {
  usePageMeta({ title: 'Page not found', noindex: true })
  return (
    <Page>
      <div className="dots notfound">
        <div className="wrap hero">
          <div className="hero-copy">
            <div className="eyebrow notfound-code">ERROR 404</div>
            <h1 className="display h-xl">This page isn't in the array.</h1>
            <p className="lead">The link may be old, or the topic isn't published yet. These pages are live:</p>
            <nav aria-label="Pages that exist" className="notfound-links">
              {LINKS.map((l) => (
                <Link key={l.to} to={l.to}>
                  <span className="name">{l.name}</span>
                  <span className="line">{l.line}</span>
                </Link>
              ))}
            </nav>
            <div className="hero-actions">
              <Link to="/" className="btn btn--lg btn--primary">Back to home</Link>
            </div>
          </div>
          <div className="hero-demo" aria-hidden="true">
            <div className="panel">
              <div className="panel-bar"><span>find(page) in topics</span></div>
              <div className="panel-body">
                <div className="cols hero-cells">
                  {CELLS.map((v, i) => (
                    <div className="col" key={v}>
                      <div className="cell cell--dim">{v}</div>
                      <div className="idx">{i}</div>
                    </div>
                  ))}
                </div>
                <div className="notfound-result">not found, return -1</div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </Page>
  )
}
