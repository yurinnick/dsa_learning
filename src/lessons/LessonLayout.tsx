import { Link } from 'react-router-dom'
import type { ReactNode } from 'react'
import { Page } from '../components/Layout'
import { usePageMeta } from '../components/usePageMeta'
import { LessonNav, SkipToViz } from '../components/LessonNav'
import { curriculum, type Category } from '../data/curriculum'
import { complexityChips, firstSentence, leadOf, pad, partOf, splitTitle, topicPath } from '../data/curriculumView'

export function LessonLayout({ category, showWhen = true, showLead = true, children }: { category: Category; showWhen?: boolean; showLead?: boolean; children: ReactNode }) {
  const part = partOf(category)
  const siblings = curriculum.filter((c) => c.part === category.part)
  const [title, subtitle] = splitTitle(category.title)
  const at = curriculum.indexOf(category)
  const prev = curriculum[at - 1]
  const next = curriculum[at + 1]
  usePageMeta({ title: title, description: firstSentence(category.core) })
  return (
    <Page main={false} wide>
      <div className="wrap wrap--wide lesson">
        <SkipToViz scope={category.slug} />
        <nav aria-label="Breadcrumb" className="crumbs">
          <Link to="/#curriculum">Topics</Link>
          <span aria-hidden="true">/</span>
          <span>{part.title}</span>
          <span aria-hidden="true">/</span>
          <b>{pad(category.n)} {category.title}</b>
        </nav>
        <div className="lesson-cols">
          <nav className="side" aria-label={`Other topics in ${part.title}`}>
            <details key={category.slug}>
              <summary>Other topics in {part.title}</summary>
              <ul>
                {siblings.map((c) => (
                  <li key={c.slug}>
                    <Link to={topicPath(c)} aria-current={c === category ? 'page' : undefined}>
                      <span>{pad(c.n)}</span><span>{c.title}</span>
                    </Link>
                  </li>
                ))}
              </ul>
            </details>
          </nav>
          <main id="main" tabIndex={-1} className="lesson-main">
            <div className="lesson-intro">
              <h1 className="display h-lesson">{title}{subtitle && <span className="lesson-sub">{subtitle}</span>}</h1>
              {showLead && <p className="lead">{leadOf(category)}</p>}
              <div className="chips">{complexityChips(category.complexity).map((c) => <span key={c} className="chip">{c}</span>)}</div>
            </div>
            {showWhen && (
              <section aria-label="When to use" className="callout">
                <span className="label">WHEN TO USE</span>
                <p>{category.when}</p>
              </section>
            )}
            <LessonNav scope={category.slug} />
            {children}
            <nav aria-label="Lesson navigation" className="lesson-nav">
              {prev && <Link className="btn" to={topicPath(prev)}>Previous: {pad(prev.n)} {prev.title}</Link>}
              {next && <Link className="btn btn--dark" to={topicPath(next)}>Next: {pad(next.n)} {next.title}</Link>}
            </nav>
          </main>
        </div>
      </div>
    </Page>
  )
}
