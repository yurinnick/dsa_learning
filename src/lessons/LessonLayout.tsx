import { Link } from 'react-router-dom'
import type { ReactNode } from 'react'
import { Page } from '../components/Layout'
import { topics, topicHref, type Tier } from '../data/topics'

interface Props {
  tier: Tier
  current: string
  title: string
  intro: string
  chips: string[]
  prev: string
  next: string
  children: ReactNode
}

export function LessonLayout({ tier, current, title, intro, chips, prev, next, children }: Props) {
  const list = topics.filter((t) => t.tier === tier)
  const cur = topics.find((t) => t.name === current)!
  return (
    <Page>
      <div className="wrap wrap--wide lesson">
        <nav aria-label="Breadcrumb" className="crumbs">
          <Link to="/#curriculum">Topics</Link>
          <span aria-hidden="true">/</span>
          <span>{tier === 'core' ? 'Core' : 'Advanced'}</span>
          <span aria-hidden="true">/</span>
          <b>{cur.n} {cur.name}</b>
        </nav>
        <div className="lesson-cols">
          <aside className="side">
            <span className="label">{tier === 'core' ? 'CORE TOPICS' : 'ADVANCED TOPICS'}</span>
            <ul>
              {list.map((t) => (
                <li key={t.n}>
                  <Link to={topicHref(t)} aria-current={t.name === current ? 'page' : undefined}>
                    <span>{t.n}</span><span>{t.name}</span>
                  </Link>
                </li>
              ))}
            </ul>
          </aside>
          <main className="lesson-main">
            <div className="lesson-intro">
              <h1 className="display h-lesson">{title}</h1>
              <p className="lead">{intro}</p>
              <div className="chips">{chips.map((c) => <span key={c} className="chip">{c}</span>)}</div>
            </div>
            {children}
            <nav aria-label="Lesson navigation" className="lesson-nav">
              <Link className="btn" to="/#curriculum">Previous: {prev}</Link>
              <Link className="btn btn--dark" to="/#curriculum">Next: {next}</Link>
            </nav>
          </main>
        </div>
      </div>
    </Page>
  )
}
