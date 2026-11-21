import { GrowthChart } from './GrowthChart'


export const why = (
  <p>Sorted order is what makes a single look so powerful. If the middle value is smaller than the target, everything before it is smaller too, so none of it can be the target. That is why half the array can be thrown away safely, and why the same loop works on any yes/no question that flips once.</p>
)

export const pitfalls = [
  <>Loop on <code>lo &lt;= hi</code> when checking single elements, and on <code>lo &lt; hi</code> for first-true searches.</>,
  <>Move to <code>mid + 1</code> or <code>mid - 1</code> when mid is ruled out. Reusing it can loop forever.</>,
  <>Try the missing-target input to watch the bracket collapse to nothing.</>,
  <>Switch to the answer-space variant to see the same loop run on a yes/no question.</>,
]

export const after = (
  <section aria-label="How the gap grows" className="prose">
    <div>
      <h2>How fast the gap grows</h2>
      <p style={{ maxWidth: 640, marginTop: 8 }}>Worst-case rounds needed to find one value in a list of n items. The orange line, checking one by one, climbs straight up as the list grows. The blue line, binary search, barely leaves the floor. Switch the range to 1,000 or a million and watch the blue line flatten even more.</p>
    </div>
    <GrowthChart />
  </section>
)
