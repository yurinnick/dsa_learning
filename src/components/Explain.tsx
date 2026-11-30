import { Fragment, type ReactNode } from 'react'
import type { ExplainCardData, LessonExplainer } from '../lessons/types'

/** Renders `code` and **bold** markup from lesson text. */
export function rich(text: string): ReactNode {
  return text.split(/(\*\*.+?\*\*(?!\*)|`[^`]+`)/g).map((part, i) => {
    if (part.startsWith('**') && part.endsWith('**') && part.length > 4) return <strong key={i}>{rich(part.slice(2, -2))}</strong>
    if (part.startsWith('`') && part.endsWith('`')) return <code key={i}>{part.slice(1, -1)}</code>
    return <Fragment key={i}>{part}</Fragment>
  })
}

function Head({ eyebrow, title, children }: { eyebrow: string; title: string; children?: ReactNode }) {
  return (
    <div className="explain-head">
      <div className="eyebrow">{eyebrow}</div>
      <h2>{title}</h2>
      {children && <p>{children}</p>}
    </div>
  )
}

function Card({ data, tone, wide }: { data: ExplainCardData; tone?: 'tint' | 'warn'; wide?: boolean }) {
  const cls = `explain-card${tone ? ` explain-card--${tone}` : ''}${wide ? ' explain-card--wide' : ''}`
  return (
    <div className={cls}>
      <h3>{data.title}</h3>
      {data.body?.map((p, i) => <p key={i}>{rich(p)}</p>)}
      {data.steps && <ol>{data.steps.map((s, i) => <li key={i}>{rich(s)}</li>)}</ol>}
    </div>
  )
}

/** The teaching text shown above the player: the idea, a worked example, what to watch for. */
export function Explainer({ explainer: e, after }: { explainer: LessonExplainer; after?: ReactNode }) {
  const cols = e.example.columns.length
  return (
    <>
      <section id="idea" data-nav="Idea" aria-label="Understand the idea" className="explain">
        <Head eyebrow="1 · THE IDEA" title={e.idea.title}>{rich(e.idea.intro)}</Head>
        <div className="explain-grid">
          <Card data={e.analogy} />
          <Card data={e.how} />
        </div>
        <div className="explain-grid">
          <Card tone="tint" data={{ title: e.when.title, body: [e.when.body] }} />
          <Card tone="warn" data={{ title: e.limits.title, body: [e.limits.body] }} />
        </div>
        {e.extra && <Card wide data={e.extra} />}
      </section>

      <section id="example" data-nav="Example" aria-label="A tiny example by hand" className="explain">
        <Head eyebrow="2 · A TINY EXAMPLE, BY HAND" title={e.example.title}>{rich(e.example.intro)}</Head>
        <div className="hand-scroll" tabIndex={0} role="region" aria-label={`${e.example.title} (scrollable)`}>
          <div className="hand-table" role="table" aria-label={e.example.title} style={{ '--cols': cols } as React.CSSProperties}>
            <div className="hand-row" role="row">
              {e.example.columns.map((c) => <div key={c} className="hand-th" role="columnheader">{c}</div>)}
            </div>
            {e.example.rows.map((row, r) => (
              <div key={r} className="hand-row" role="row">
                {row.map((cell, c) => (
                  <div key={c} role="cell" className={r === e.example.rows.length - 1 ? 'hand-done' : undefined}>{rich(cell)}</div>
                ))}
              </div>
            ))}
          </div>
        </div>
        <p>{rich(e.example.outro)}</p>
      </section>

      {after}

      <Head eyebrow="3 · WATCH IT RUN" title={e.watch.title}>{rich(e.watch.notice)}</Head>
    </>
  )
}
