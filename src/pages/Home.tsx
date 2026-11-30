import { useState } from 'react'
import { Link } from 'react-router-dom'
import { Page } from '../components/Layout'
import { usePageMeta } from '../components/usePageMeta'
import { curriculum, parts, type Part } from '../data/curriculum'
import { categoryBySlug, firstSentence, pad, splitTitle, topicPath } from '../data/curriculumView'
import { getLesson } from '../lessons/registry'
import { loadResume } from '../progress'

const HERO = [2, 5, 8, 12, 16, 23, 38, 56, 72, 91]

function PartBlock({ part, index }: { part: Part; index: number }) {
  const list = curriculum.filter((c) => c.part === part.id)
  return (
    <div className="tier-block">
      <div className="tier-head">
        <span className={`tier ${index < 2 ? 'tier--core' : 'tier--adv'}`}>{part.id.toUpperCase()}</span>
        <span>{part.title}</span>
      </div>
      <div className="grid grid--topics">
        {list.map((c) => (
          <Link key={c.slug} to={topicPath(c)} className="topic-card">
            <span className="n">{pad(c.n)}</span>
            <span className="name">{c.title}</span>
            <span className="line">{firstSentence(c.core)}</span>
            <span className="open">{getLesson(c.slug) ? 'Open topic' : 'Read notes'}</span>
          </Link>
        ))}
      </div>
    </div>
  )
}

/** One recorded run of binary search for 23: the range, the middle and what the learner reads at each step. */
const HERO_STEPS = [
  { lo: 0, hi: 9, mid: -1, head: 'lo = 0, hi = 9', tail: 'Searching for 23. The range is the whole array.' },
  { lo: 0, hi: 9, mid: 4, head: 'mid = 4', tail: "holds 16, which is smaller than 23. The target can't be on the left, so lo moves to 5." },
  { lo: 5, hi: 9, mid: 7, head: 'mid = 7', tail: "holds 56, which is larger than 23. The target can't be on the right, so hi moves to 6." },
  { lo: 5, hi: 6, mid: 5, head: 'mid = 5', tail: 'holds 23. Found at index 5.' },
]

function HeroDemo() {
  const [si, setSi] = useState(0)
  const last = HERO_STEPS.length - 1
  const cur = HERO_STEPS[si]
  const found = si === last
  const checks = si === 0 ? 'No checks yet, a linear scan needs up to 10' : `${si} ${si === 1 ? 'check' : 'checks'} so far, a linear scan needs 6`
  return (
    <div className="panel">
      <div className="panel-bar"><span>binary_search, target = 23</span><span>step {si + 1} of {HERO_STEPS.length}</span></div>
      <div className="panel-body">
        <div className="cols hero-cells">
          {HERO.map((v, i) => {
            const inR = i >= cur.lo && i <= cur.hi
            const mid = i === cur.mid
            const cls = mid ? (found ? 'cell--ans' : 'cell--hot') : inR ? '' : 'cell--dim'
            const label = [i === cur.lo && 'lo', mid && 'mid', i === cur.hi && 'hi'].filter(Boolean).join('\u00B7')
            return (
              <div className="col" key={i}>
                <div className={`cell ${cls}`}>{v}</div>
                <div className="idx">{i}</div>
                <div className={`ptr${mid && !found ? ' ptr--hot' : ''}`}>{label}</div>
              </div>
            )
          })}
        </div>
        <div className="note" aria-live="polite">
          <span className={found ? 'cool' : 'hot'}>{cur.head}</span> {cur.tail}
        </div>
        <div className="row">
          <div className="row row--tight">
            <button type="button" className="btn" onClick={() => setSi(si - 1)} disabled={si === 0}>Back</button>
            <button type="button" className="btn btn--dark" onClick={() => setSi(si + 1)} disabled={found}>{si === 0 ? 'Start' : found ? 'Done' : 'Next step'}</button>
          </div>
          <div className="progress" aria-hidden="true"><div style={{ width: `${Math.round(((si + 1) / HERO_STEPS.length) * 100)}%` }} /></div>
        </div>
        <div className="verified">
          <svg aria-hidden="true" width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="#1D4ED8" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M3 8.5l3.2 3L13 4.5" /></svg>
          <span>Matches brute force</span>
          <span className="mono">{checks}</span>
        </div>
      </div>
    </div>
  )
}

/** "Welcome back" link to the lesson the learner left partway through, if any. */
function ResumeCard() {
  const [resume] = useState(loadResume)
  const category = resume && categoryBySlug(resume.slug)
  if (!resume || !category || !getLesson(category.slug)) return null
  return (
    <Link to={topicPath(category)} className="resume">
      <span className="resume-kicker">Welcome back</span>
      <span className="resume-name">{splitTitle(category.title)[0]}, step {resume.step + 1} of {resume.total}</span>
      <span className="resume-go">Resume &rarr;</span>
    </Link>
  )
}

const Cell = ({ v, c = '' }: { v: string; c?: string }) => <div className={`cell ${c}`}>{v}</div>

function Kits() {
  const arr: [string, string, string, string][] = [
    ['1', 'cell--dim', '', ''], ['3', 'cell--dim', '', ''], ['5', 'cell--dim', '', ''],
    ['7', '', 'lo', 'on'], ['9', 'cell--hot', 'mid', 'on'], ['11', '', '', 'on'], ['13', '', 'hi', 'on'],
  ]
  const list: [string, string, string][] = [
    ['1', '', 'prev'], ['→', 'arrow', ''], ['2', 'cell--hot', 'cur'], ['→', 'arrow', ''], ['3', '', 'next'], ['→', 'arrow', ''], ['null', 'cell--dim', ''],
  ]
  const table = [0, 0, 0, 0, 0, 0, 1, 1, 1, 1, 0, 1, 1, 2, 2, 0, 1, 2, 2, 3]
  return (
    <section aria-label="Visual kits" className="wrap kits">
      <div className="section-head section-head--wide">
        <h2 className="h-section">One trace engine, a picture for every topic</h2>
        <p className="body-lg">Each algorithm records its steps once. A small set of reusable pictures draws them, so every topic arrives with the same controls: step forward and back, scrub, jump to a line of code.</p>
      </div>
      <div className="grid grid--kits">
        <article className="card kit">
          <div className="kit-art"><div className="cols">
            {arr.map(([v, c, l, on], i) => (
              <div className="col" key={i} style={{ gap: 4 }}>
                <div className={`bar${on ? ' bar--on' : ''}`} />
                <Cell v={v} c={c} />
                <div className={`ptr${l === 'mid' ? ' ptr--hot' : ''}`}>{l}</div>
              </div>
            ))}
          </div></div>
          <div className="kit-text"><h3>Array</h3><p>Pointers, brackets and ruled-out regions over a row of cells.</p><p className="small">Two pointers, sliding window, binary search, prefix sums</p></div>
        </article>

        <article className="card kit">
          <div className="kit-art kit-art--center" style={{ gap: 24 }}>
            <div className="kit-stack"><Cell v="75" /><Cell v="71" /><Cell v="69" c="cell--hot" /></div>
            <div className="kit-side"><span style={{ color: 'var(--orange)', fontWeight: 700 }}>top</span><span>next is 76</span><span>pops 71, 69</span></div>
          </div>
          <div className="kit-text"><h3>Stack and queue</h3><p>Push and pop flashes, with a side panel that other kits can reuse.</p><p className="small">Monotonic stack, BFS queue, Dijkstra priority queue</p></div>
        </article>

        <article className="card kit">
          <div className="kit-art"><div className="cols" style={{ gap: 2, width: '100%' }}>
            {list.map(([v, c, l], i) => (
              <div className="col" key={i}>
                {c === 'arrow' ? <div className="arrow">{v}</div> : <Cell v={v} c={c} />}
                <div className={`ptr${l === 'cur' ? ' ptr--hot' : ''}`}>{l}</div>
              </div>
            ))}
          </div></div>
          <div className="kit-text"><h3>Linked list</h3><p>Boxes and arrows with named pointers that rewire step by step.</p><p className="small">Reverse a list, fast and slow pointers, LRU cache</p></div>
        </article>

        <article className="card kit">
          <div className="kit-art kit-art--center"><div className="kit-table">
            {table.map((v, i) => <Cell key={i} v={String(v)} c={i === 19 ? 'cell--hot' : i === 13 ? 'cell--soft' : ''} />)}
          </div></div>
          <div className="kit-text"><h3>Table</h3><p>A grid that fills in, with the cells each answer depends on lit up.</p><p className="small">Climbing stairs, longest common subsequence, knapsack</p></div>
        </article>

        <article className="card kit">
          <div className="kit-art"><div className="kit-hash">
            {[['0', '2 : 0', false], ['1', '7 : 1    11 : 2', true], ['2', '15 : 3', false]].map(([i, v, hit]) => (
              <div className="hash-row" key={String(i)}><div className="hash-idx">{i}</div><div className={`hash-val${hit ? ' hash-val--hit' : ''}`}>{v}</div></div>
            ))}
          </div></div>
          <div className="kit-text"><h3>Hash map</h3><p>Buckets that fill as keys arrive, with lookups that hit or miss.</p><p className="small">Two sum, group anagrams, prefix sums with counts</p></div>
        </article>

        <article className="card kit">
          <div className="kit-art"><div className="kit-time">
            {[[4, 34, ''], [30, 36, 'hot'], [62, 30, '']].map(([l, w, c], i) => (
              <div className="track" key={i}><i className={String(c)} style={{ left: `${l}%`, width: `${w}%` }} /></div>
            ))}
          </div></div>
          <div className="kit-text"><h3>Timeline</h3><p>Interval bars with a sweep line and a live counter.</p><p className="small">Merge intervals, meeting rooms, greedy scheduling</p></div>
        </article>
      </div>
      <p className="body-lg" style={{ fontSize: 15 }}>The same engine also draws trees, graphs, grids and bit rows.</p>
    </section>
  )
}

export function Home() {
  usePageMeta({})
  return (
    <Page cta>
      <section className="dots">
        <div className="wrap hero">
          <div className="hero-copy">
            <div className="eyebrow">DATA STRUCTURES AND ALGORITHMS FOR CODING INTERVIEWS</div>
            <h1 className="display h-xl">See the algorithm run before you write it.</h1>
            <p className="lead">Step through arrays, trees, graphs and dynamic programming one move at a time. Each lesson ends with LeetCode problems that use exactly what you just watched.</p>
            <div className="hero-actions">
              <Link to="/topics/binary-search" className="btn btn--lg btn--primary">Try the Binary Search lesson</Link>
              <Link to="/#curriculum" className="btn btn--lg">See the full path</Link>
            </div>
            <ResumeCard />
          </div>
          <div className="hero-demo"><HeroDemo /></div>
        </div>
      </section>

      <section id="curriculum" className="wrap curriculum">
        <div className="section-head">
          <h2 className="h-section">From arrays to dynamic programming</h2>
          <p className="body-lg">33 topics in six parts, from arrays to game theory. Every topic has a step-through lesson, a reference template and a LeetCode list.</p>
        </div>
        {parts.map((part, i) => <PartBlock key={part.id} part={part} index={i} />)}
      </section>

      <Kits />

      <section id="how" className="how">
        <div className="wrap">
          <h2 className="h-section" style={{ maxWidth: 640 }}>Every lesson follows the same three beats</h2>
          <div className="grid grid--how">
            <div className="how-item">
              <div className="how-art" aria-hidden="true">
                <Cell v="2" c="cell--dim" /><Cell v="8" /><Cell v="12" c="cell--hot" /><Cell v="16" /><Cell v="23" />
              </div>
              <div className="step">1. WATCH</div>
              <h3>Step through it</h3>
              <p>Pointers, stacks and queues move on screen while the matching line of code lights up. Go forward, go back, change the input.</p>
            </div>
            <div className="how-item">
              <div className="how-art" aria-hidden="true">
                <div className="how-code">
                  <div>mid = (lo + hi) // 2</div>
                  <div className="on">if nums[mid] == target: return mid</div>
                  <div>elif nums[mid] &lt; target: lo = mid + 1</div>
                </div>
              </div>
              <div className="step">2. READ THE CODE</div>
              <h3>See which line runs</h3>
              <p>Click any line of the code to jump to the first step that runs it, so the logic and the picture stay connected.</p>
            </div>
            <div className="how-item">
              <div className="how-art" aria-hidden="true"><div className="mini-problem"><span>704. Binary Search</span><span className="level level--easy">Easy</span></div></div>
              <div className="step">3. SOLVE</div>
              <h3>Take it to LeetCode</h3>
              <p>A short, ordered problem list per topic, easy to hard, each tagged with the idea it tests.</p>
            </div>
          </div>
        </div>
      </section>

      <section className="cta">
        <div className="wrap">
          <div className="cta-copy">
            <h2 className="h-section">Pick a topic, press Next, watch the pointers move.</h2>
            <p>All 33 topics have a step-through lesson. Start with Binary Search, or pick any topic above.</p>
          </div>
          <Link to="/topics/binary-search" className="btn btn--lg btn--light">Open the lesson</Link>
        </div>
      </section>
    </Page>
  )
}
