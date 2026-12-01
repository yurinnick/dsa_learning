import { Fragment, type ReactNode } from 'react'
import type { ExplainCardData, LessonExplainer, TechniqueSection } from '../lessons/types'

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
export function Explainer({ explainer: e, split }: { explainer: LessonExplainer; split?: boolean }) {
  return (
    <>
      <section id="idea" data-nav="Idea" aria-label="Understand the idea" className="explain">
        <Head eyebrow="1 · THE IDEA" title={e.idea.title}>{rich(e.idea.intro)}</Head>
        <div className="explain-grid">
          <Card data={e.analogy} />
          {!split && <Card data={e.how} />}
        </div>
        <div className="explain-grid">
          <Card tone="tint" data={{ title: e.when.title, body: [e.when.body] }} />
          <Card tone="warn" data={{ title: e.limits.title, body: [e.limits.body] }} />
        </div>
        {e.extra && <Card wide data={e.extra} />}
      </section>

      {!split && <ExampleBlock id="example" eyebrow="2 · A TINY EXAMPLE, BY HAND" example={e.example} />}

      {!split && <Head eyebrow="3 · WATCH IT RUN" title={e.watch.title}>{rich(e.watch.notice)}</Head>}
    </>
  )
}

function ExampleBlock({ id, eyebrow, example: x }: { id?: string; eyebrow: string; example: LessonExplainer['example'] }) {
  const cols = x.columns.length
  return (
    <section id={id} data-nav={id ? 'Example' : undefined} aria-label="A tiny example by hand" className="explain">
      <Head eyebrow={eyebrow} title={x.title}>{rich(x.intro)}</Head>
      <div className="hand-scroll" tabIndex={0} role="region" aria-label={`${x.title} (scrollable)`}>
        <div className="hand-table" role="table" aria-label={x.title} style={{ '--cols': cols } as React.CSSProperties}>
          <div className="hand-row" role="row">
            {x.columns.map((c) => <div key={c} className="hand-th" role="columnheader">{c}</div>)}
          </div>
          {x.rows.map((row, r) => (
            <div key={r} className="hand-row" role="row">
              {row.map((cell, c) => (
                <div key={c} role="cell" className={r === x.rows.length - 1 ? 'hand-done' : undefined}>{rich(cell)}</div>
              ))}
            </div>
          ))}
        </div>
      </div>
      <p>{rich(x.outro)}</p>
    </section>
  )
}

/** One variant of a multi-variant lesson: its title and intro, plus its own how, example and watch notes when authored. The player follows it. */
export function TechniqueIntro({ section: t, index, total, numbered }: { section: TechniqueSection & { title: string }; index: number; total: number; numbered: boolean }) {
  return (
    <div className="explain">
      <Head eyebrow={`${numbered ? `${index + 2} · ` : ''}TECHNIQUE ${index + 1} OF ${total}`} title={t.title}>{t.intro && rich(t.intro)}</Head>
      {t.how && <Card wide data={t.how} />}
      {t.example && <ExampleBlock eyebrow="A TINY EXAMPLE, BY HAND" example={t.example} />}
      {t.watch && <Head eyebrow="WATCH IT RUN" title={t.watch.title}>{rich(t.watch.notice)}</Head>}
    </div>
  )
}
