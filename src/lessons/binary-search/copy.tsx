import { ExplainCard, ExplainHead } from '../../components/Explain'
import { GrowthChart } from './GrowthChart'

const ROWS: { look: string; value: string; compare: string; left: string; done?: boolean }[] = [
  { look: 'Index 3, the middle of 0 to 6', value: '8', compare: '8 is smaller, too small', left: 'Indices 4 to 6: 9, 12, 15' },
  { look: 'Index 5, the middle of 4 to 6', value: '12', compare: '12 is larger, too big', left: 'Index 4 only: 9' },
  { look: 'Index 4', value: '9', compare: '9 equals 9, found', left: 'Done after 3 looks', done: true },
]

export const why = (
  <p>Sorted order is what makes a single look so powerful. If the middle value is smaller than the target, everything before it is smaller too, so none of it can be the target. That is why half the array can be thrown away safely, and why the same loop works on any yes/no question that flips once.</p>
)

export const pitfalls = [
  <>Loop on <code>lo &lt;= hi</code> when checking single elements, and on <code>lo &lt; hi</code> for first-true searches.</>,
  <>Move to <code>mid + 1</code> or <code>mid - 1</code> when mid is ruled out. Reusing it can loop forever.</>,
  <>Try the missing-target input to watch the bracket collapse to nothing.</>,
  <>Switch to the answer-space variant to see the same loop run on a yes/no question.</>,
]

export const before = (
  <>
    <section aria-label="Understand the idea" className="explain">
      <ExplainHead eyebrow="1 · THE IDEA" title="Look in the middle, then throw away half">
        Searching a long list one item at a time is slow. With a million items you might have to look at every one. If the list is sorted you don't have to. A single look at the middle item tells you which half the answer cannot be in, so you can ignore that half completely, then repeat on the half that is left.
      </ExplainHead>
      <div className="explain-grid">
        <ExplainCard title="Think of a guessing game">
          <p>I'm thinking of a number from 1 to 100, and I will only answer "higher" or "lower". Guessing 1, then 2, then 3 could take a hundred turns. Guessing 50 is smarter: whatever I say, you have ruled out 50 numbers at once.</p>
          <p>Next you guess the middle of what is left, and keep going. Seven guesses are always enough for 100 numbers. Binary search is this exact game, played on a sorted array, where comparing with the middle item is the "higher or lower" answer.</p>
        </ExplainCard>
        <ExplainCard title="How it works">
          <ol>
            <li>Keep two markers, <code>lo</code> and <code>hi</code>, around the part of the array that could still hold the target. At the start that is everything.</li>
            <li>Look at the middle item, called <code>mid</code>.</li>
            <li>If it equals the target, you are done. If it is smaller, it and everything before it are too small, so move <code>lo</code> to just after it. If it is larger, move <code>hi</code> to just before it.</li>
            <li>Repeat. If <code>lo</code> ends up past <code>hi</code>, nothing is left and the target is not there.</li>
          </ol>
        </ExplainCard>
      </div>
      <div className="explain-grid">
        <ExplainCard tone="tint" title="Reach for it when">
          <p>The data is sorted, the problem asks for something faster than scanning everything, or it asks for the smallest or largest value that satisfies a condition.</p>
        </ExplainCard>
        <ExplainCard tone="warn" title="It only works if">
          <p>Order tells you which side to discard. In an unsorted array a too-small middle says nothing about the items before it, so the method breaks.</p>
        </ExplainCard>
      </div>
      <ExplainCard wide title="It also works without an array">
        <p>Suppose the question is "can Koko finish her bananas at speed k?" If the answer is yes at speed 5, it is also yes at 6, 7 and 8. As k grows the answers go no, no, no, yes, yes, yes, which is as good as sorted. So you can binary search the speeds themselves. The second tab in the visualizer below does exactly this.</p>
      </ExplainCard>
    </section>

    <section aria-label="A tiny example by hand" className="explain">
      <ExplainHead eyebrow="2 · A TINY EXAMPLE, BY HAND" title="Find 9 in a short sorted list">
        The list is <code>[1, 3, 6, 8, 9, 12, 15]</code>, indices 0 to 6. Scanning from the left would look at five items before reaching 9.
      </ExplainHead>
      <div className="hand-scroll">
        <div className="hand-table" role="table" aria-label="Searching for 9, step by step">
          <div className="hand-th" role="columnheader">LOOK AT</div>
          <div className="hand-th" role="columnheader">VALUE</div>
          <div className="hand-th" role="columnheader">COMPARED WITH 9</div>
          <div className="hand-th" role="columnheader">WHAT IS LEFT</div>
          {ROWS.flatMap((r) => {
            const tone = r.done ? ' hand-done' : ''
            return [
              <div key={`${r.look}a`} className={tone} role="cell">{r.look}</div>,
              <div key={`${r.look}b`} className={`mono${tone}`} role="cell">{r.value}</div>,
              <div key={`${r.look}c`} className={tone} role="cell" style={r.done ? { fontWeight: 600 } : undefined}>{r.compare}</div>,
              <div key={`${r.look}d`} className={tone} role="cell">{r.left}</div>,
            ]
          })}
        </div>
      </div>
      <p>Three looks instead of five, and the gap widens fast: with a million items, about 20 looks instead of up to a million.</p>
    </section>

    <ExplainHead eyebrow="3 · WATCH IT RUN" title="Now step through a longer one">
      Notice three things. The blue bracket above the cells is the part that could still hold the answer. The orange cell is always the middle of that bracket. After every comparison the bracket loses at least half its cells.
    </ExplainHead>
  </>
)

export const after = (
  <section aria-label="How the gap grows" className="prose">
    <div>
      <h2>How fast the gap grows</h2>
      <p style={{ maxWidth: 640, marginTop: 8 }}>Worst-case rounds needed to find one value in a list of n items. The orange line, checking one by one, climbs straight up as the list grows. The blue line, binary search, barely leaves the floor. Switch the range to 1,000 or a million and watch the blue line flatten even more.</p>
    </div>
    <GrowthChart />
  </section>
)
