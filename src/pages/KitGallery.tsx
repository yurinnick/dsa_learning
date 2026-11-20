import type { ReactNode } from 'react'
import { ArrayStrip } from '../components/visuals/ArrayStrip'
import { Bits } from '../components/visuals/Bits'
import { DpTable } from '../components/visuals/DpTable'
import { GraphView } from '../components/visuals/GraphView'
import { Grid } from '../components/visuals/Grid'
import { HashTable } from '../components/visuals/HashTable'
import { Lane } from '../components/visuals/Lane'
import { LinkedList } from '../components/visuals/LinkedList'
import { Timeline } from '../components/visuals/Timeline'
import { Tree } from '../components/visuals/Tree'
import type { GridCell } from '../components/visuals/Grid'

/** Dev-only gallery of every visual kit with static data. Registered only when import.meta.env.DEV. */

function Demo({ title, children }: { title: string; children: ReactNode }) {
  return (
    <div style={{ marginBottom: 24 }}>
      <h3 style={{ margin: '0 0 8px', fontSize: 15 }}>{title}</h3>
      {children}
    </div>
  )
}

function Section({ id, title, children }: { id: string; title: string; children: ReactNode }) {
  return (
    <section id={id} aria-labelledby={`${id}-h`} style={{ margin: '40px 0' }}>
      <h2 id={`${id}-h`} style={{ margin: '0 0 16px' }}>{title}</h2>
      {children}
    </section>
  )
}

const vals = [2, 3, 5, 7, 11, 13, 17, 19]
const strip = (f: (i: number) => object = () => ({})) => vals.map((v, i) => ({ value: String(v), ...f(i) }))

const gridOf = (rows: string[], map: Record<string, GridCell['state']>): GridCell[][] =>
  rows.map(r => [...r].map(ch => ({ value: ch === '.' ? 0 : 1, state: map[ch] ?? 'plain' })))

export default function KitGallery() {
  return (
    <main className="wrap" style={{ paddingBottom: 64 }}>
      <h1>Kit gallery (dev only)</h1>

      <Section id="array" title="ArrayStrip">
        <Demo title="Binary search: window, mid, ruled out">
          <ArrayStrip label="Binary search" cells={strip(i => ({
            state: i === 3 ? 'hot' : i < 2 ? 'dim' : undefined,
            pointers: [i === 2 && 'L', i === 3 && { name: 'mid', hot: true }, i === 5 && 'R'].filter(Boolean),
          }))} ranges={[{ from: 0, to: 1, kind: 'dim' }, { from: 2, to: 5, label: 'window' }]} />
        </Demo>
        <Demo title="Sliding window with two strings (below row)">
          <ArrayStrip label="Two rows" caption="text" cells={'abcabcbb'.split('').map((c, i) => ({ value: c, pointers: i === 2 ? ['r'] : i === 0 ? ['l'] : [] }))}
            ranges={[{ from: 0, to: 2, label: 'abc', hot: true }]}
            below={{ caption: 'pattern', cells: 'abc'.split('').map(c => ({ value: c, state: 'soft' as const })) }} />
        </Demo>
        <Demo title="Bars with prefix-sum line">
          <ArrayStrip label="Bars" mode="bars" cells={[3, 1, 4, 1, 5, 9, 2, 6].map((v, i) => ({ value: String(v), state: i === 5 ? 'hot' : undefined, mark: i === 2 ? 'compare' : i === 3 ? 'swap' : undefined }))}
            line={[3, 4, 8, 9, 14, 23, 25, 31]} />
        </Demo>
      </Section>

      <Section id="bits" title="Bits">
        <Demo title="n & (n - 1)">
          <Bits words={[
            { name: 'n', value: 44, states: { 2: 'set' } },
            { name: 'n - 1', value: 43, op: '&' },
            { name: 'result', value: 44 & 43, result: true, states: { 2: 'cleared' } },
          ]} />
        </Demo>
        <Demo title="Mask as subset">
          <Bits width={8} words={[{ name: 'mask', value: 5, states: { 0: 'mask', 2: 'mask' } }]} subset={{ items: ['a', 'b', 'c'], mask: 5 }} />
        </Demo>
        <Demo title="32-bit negative (scrolls in own box)">
          <Bits width={32} words={[{ name: '-6', value: -6, states: { 31: 'toggled' } }]} />
        </Demo>
      </Section>

      <Section id="dp" title="DpTable">
        <Demo title="1D climbing stairs">
          <DpTable label="Climbing stairs" cells={[1, 1, 2, 3, 5, 8, null, null].map((v, i) => ({ value: v, state: i === 5 ? 'current' as const : i === 3 || i === 4 ? 'from' as const : undefined, base: i < 2 }))} recurrence="dp[5] = dp[4] + dp[3]" />
        </Demo>
        <Demo title="2D edit distance">
          <DpTable label="Edit distance" corner="i \ j" colHeaders={['', 'h', 'o', 's']} rowHeaders={['', 'r', 'o', 's']}
            cells={[[0, 1, 2, 3], [1, 1, 2, 3], [2, 2, 1, 2], [3, 3, 2, { value: 1, state: 'current' } as never]].map(r => r.map(v => typeof v === 'object' ? v : { value: v }))}
            recurrence="min(dp[i-1][j], dp[i][j-1], dp[i-1][j-1] + cost)" />
        </Demo>
        <Demo title="State machine with choices">
          <DpTable label="Stock" mode="state-machine" colHeaders={['hold', 'sold', 'rest']} rowHeaders={['d0', 'd1', 'd2']}
            cells={[[{ value: -1, base: true }, { value: 0 }, { value: 0 }], [{ value: -1 }, { value: 1, state: 'from' as const }, { value: 0 }], [{ value: 1, state: 'current' as const }, { value: -1 }, { value: 1, state: 'dim' as const }]]}
            choices={[{ label: 'take', values: [1, 2, 3], picked: [1] }, { label: 'skip', values: [0, 2, 2] }]} />
        </Demo>
      </Section>

      <Section id="graph" title="GraphView">
        <Demo title="BFS: current, waiting, done, source">
          <GraphView tableTitle="order" nodes={[
            { id: 'A', x: 80, y: 180, state: 'done', role: 'source', label: '0' },
            { id: 'B', x: 240, y: 90, state: 'current', label: '1' },
            { id: 'C', x: 240, y: 270, state: 'waiting', label: '1' },
            { id: 'D', x: 420, y: 180, state: 'unseen', role: 'target' },
          ]} edges={[{ from: 'A', to: 'B', state: 'tree' }, { from: 'A', to: 'C', state: 'examined' }, { from: 'B', to: 'D' }, { from: 'C', to: 'D' }]} />
        </Demo>
        <Demo title="Dijkstra: directed, weights, path">
          <GraphView directed tableTitle="dist" nodes={[
            { id: 'A', x: 80, y: 180, state: 'done', role: 'source', label: '0' },
            { id: 'B', x: 280, y: 90, state: 'current', label: '4' },
            { id: 'C', x: 280, y: 270, state: 'waiting', label: '2' },
            { id: 'D', x: 470, y: 180, state: 'target', label: '9' },
          ]} edges={[{ from: 'A', to: 'B', weight: 4, state: 'path' }, { from: 'A', to: 'C', weight: 2 }, { from: 'B', to: 'D', weight: 5, state: 'path' }, { from: 'C', to: 'D', weight: 8, state: 'removed' }]} />
        </Demo>
        <Demo title="MST and bridge with badges">
          <GraphView nodes={[
            { id: 'A', x: 80, y: 90, state: 'done', badge: '1' }, { id: 'B', x: 280, y: 90, state: 'done', badge: '1' },
            { id: 'C', x: 80, y: 270, state: 'waiting', badge: '2' }, { id: 'D', x: 280, y: 270, state: 'unseen', badge: '2' },
          ]} edges={[{ from: 'A', to: 'B', weight: 1, state: 'mst' }, { from: 'A', to: 'C', weight: 3, state: 'bridge' }, { from: 'C', to: 'D', weight: 2, state: 'mst' }, { from: 'B', to: 'D', weight: 6 }]} />
        </Demo>
      </Section>

      <Section id="grid" title="Grid">
        <Demo title="Islands flood fill">
          <Grid label="Islands" rowHeaders colHeaders cells={gridOf(['11.1.', '1..11', '..111', '1...1'], { '.': 'wall' }).map((row, r) => row.map((c, k) => ({ ...c, state: r === 1 && k === 0 ? 'current' as const : r === 0 && k < 2 ? 'visited' as const : c.state })))} />
        </Demo>
        <Demo title="Before and after with outline">
          <Grid label="Rotate" caption="before" cells={[[1, 2, 3], [4, 5, 6], [7, 8, 9]].map(r => r.map(v => ({ value: v })))} outlines={[{ r0: 0, c0: 0, r1: 2, c1: 2, label: 'ring', kind: 'hot' }]}
            second={{ caption: 'after', cells: [[7, 4, 1], [8, 5, 2], [9, 6, 3]].map(r => r.map(v => ({ value: v, state: 'answer' as const }))) }} />
        </Demo>
        <Demo title="N-Queens marks, arrows, 8x8">
          <Grid label="Queens" cells={Array.from({ length: 8 }, (_, r) => Array.from({ length: 8 }, (_, c) => ({
            mark: [1, 3, 0, 2, 5, 7, 4, 6][r] === c && r < 4 ? 'Q' : undefined,
            state: r === 4 && c === 5 ? 'current' as const : (r + c) % 2 && r > 5 ? 'dim' as const : 'plain' as const,
            arrow: r === 5 && c === 2 ? 'up' as const : undefined,
          })))} />
        </Demo>
      </Section>

      <Section id="hash" title="HashTable">
        <Demo title="Buckets with lookup">
          <HashTable title="seen" incoming={{ key: '7', bucket: 2, label: 'lookup' }} buckets={[
            { entries: [] }, { entries: [{ key: '1', value: 0 }, { key: '8', value: 4, state: 'miss' }] }, { entries: [{ key: '7', value: 3, state: 'hit' }] }, { entries: [{ key: '3', value: 5, state: 'new' }] },
          ]} />
        </Demo>
        <Demo title="Counter map">
          <HashTable title="window" counts={[{ key: 'a', value: 2, state: 'hot' }, { key: 'b', value: 1 }, { key: 'c', value: 1, state: 'evicted' }]} />
        </Demo>
        <Demo title="Empty">
          <HashTable title="cache" counts={[]} />
        </Demo>
      </Section>

      <Section id="lane" title="Lane">
        <Demo title="Stack with push">
          <Lane kind="stack" title="Stack" items={[{ id: '(' }, { id: '[' }, { id: '{', current: true }]} op={{ type: 'push', id: '{' }} />
        </Demo>
        <Demo title="Priority queue">
          <Lane kind="pq" title="Heap" hint="smallest key first" items={[{ id: 'B', key: 4 }, { id: 'A', key: 0, current: true }, { id: 'C', key: 2 }]} op={{ type: 'push', id: 'B' }} />
        </Demo>
        <Demo title="Queue with capacity and pop ghost">
          <Lane kind="queue" title="Queue" capacity={5} items={[{ id: 'B' }, { id: 'C' }, { id: 'D' }]} op={{ type: 'pop', id: 'A' }} />
        </Demo>
      </Section>

      <Section id="ll" title="LinkedList">
        <Demo title="Cycle with slow/fast">
          <LinkedList lists={[{ nodes: [{ id: 'a', val: 1, next: 'b' }, { id: 'b', val: 2, next: 'c' }, { id: 'c', val: 3, next: 'd' }, { id: 'd', val: 4, next: 'b' }] }]} pointers={[{ name: 'slow', at: 'b' }, { name: 'fast', at: 'd' }]} hotPointers={['fast']} />
        </Demo>
        <Demo title="Reversal with dummy">
          <LinkedList lists={[{ nodes: [{ id: 'z', val: 0, next: 'a', tone: 'dummy' }, { id: 'a', val: 1, next: null, tone: 'done' }, { id: 'b', val: 2, next: 'a', tone: 'hot' }, { id: 'c', val: 3, next: null }] }]}
            pointers={[{ name: 'prev', at: 'a' }, { name: 'cur', at: 'b' }, { name: 'next', at: 'c' }]} hotPointers={['cur']} hotLinks={['b']} />
        </Demo>
        <Demo title="Two lists (merge) and doubly">
          <LinkedList lists={[{ label: 'l1', nodes: [{ id: 'a', val: 1, next: 'b' }, { id: 'b', val: 4, next: null }] }, { label: 'l2', nodes: [{ id: 'c', val: 2, next: 'd' }, { id: 'd', val: 3, next: null, tone: 'dim' }] }]} pointers={[{ name: 'p1', at: 'a' }, { name: 'p2', at: 'c' }]} />
          <div style={{ height: 16 }} />
          <LinkedList doubly lists={[{ nodes: [{ id: 'a', val: 1, next: 'b', prev: null }, { id: 'b', val: 2, next: 'c', prev: 'a' }, { id: 'c', val: 3, next: null, prev: 'b' }] }]} pointers={[{ name: 'head', at: 'a' }]} />
        </Demo>
      </Section>

      <Section id="timeline" title="Timeline">
        <Demo title="Merge intervals with result">
          <Timeline title="Merge" intervals={[{ id: 'A', start: 1, end: 3, state: 'merged' }, { id: 'B', start: 2, end: 6, state: 'active' }, { id: 'C', start: 8, end: 10 }, { id: 'D', start: 15, end: 18, state: 'removed' }]}
            result={{ label: 'Merged', items: [{ text: '[1,6]', state: 'merged' }] }} />
        </Demo>
        <Demo title="Sweep line with events">
          <Timeline title="Meeting rooms" domain={[0, 12]} tickStep={2} intervals={[{ id: 'A', start: 0, end: 5, state: 'active' }, { id: 'B', start: 3, end: 8, state: 'conflict' }, { id: 'C', start: 6, end: 10 }]}
            sweep={{ x: 4, count: 2 }} events={[{ x: 0, delta: 1 }, { x: 3, delta: 1, current: true }, { x: 5, delta: -1 }]} />
        </Demo>
        <Demo title="Activity selection chosen">
          <Timeline intervals={[{ id: 'A', start: 1, end: 4, state: 'chosen', label: 'a long label here' }, { id: 'B', start: 3, end: 5, state: 'removed' }, { id: 'C', start: 5, end: 7, state: 'chosen' }]} result={{ label: 'Chosen', items: [], emptyText: 'none yet' }} />
        </Demo>
      </Section>

      <Section id="tree" title="Tree">
        <Demo title="Binary tree traversal">
          <Tree tree={{ id: 'r', label: '5', children: [{ id: 'a', label: '3', children: [{ id: 'c', label: '1' }, null] }, { id: 'b', label: '8', children: [null, { id: 'd', label: '9' }] }] }}
            nodeStates={{ r: 'visited', a: 'current', c: 'done', b: 'unseen', d: 'pruned' }} edgeStates={{ a: 'active', c: 'path' }} />
        </Demo>
        <Demo title="Trie and heap with array">
          <Tree tree={{ id: 't', label: '', children: [{ id: 't1', label: '', edgeLabel: 'c', children: [{ id: 't2', label: '', edgeLabel: 'a', terminal: true }] }, { id: 't3', label: '', edgeLabel: 'd', terminal: true }] }} nodeStates={{ t2: 'answer' }} />
          <div style={{ height: 16 }} />
          <Tree showArray tree={{ id: 'h0', label: '1', children: [{ id: 'h1', label: '3', children: [{ id: 'h3', label: '6' }, { id: 'h4', label: '5' }] }, { id: 'h2', label: '4' }] }} nodeStates={{ h0: 'current' }} />
        </Demo>
        <Demo title="Segment tree and DSU forest">
          <Tree tree={{ id: 's', label: '16', sub: '[0,3]', children: [{ id: 's1', label: '4', sub: '[0,1]' }, { id: 's2', label: '12', sub: '[2,3]' }] }} nodeStates={{ s: 'visited', s2: 'path' }} />
          <div style={{ height: 16 }} />
          <Tree tree={[{ id: 'u1', label: '1', children: [{ id: 'u2', label: '2' }] }, { id: 'u3', label: '3' }]} nodeStates={{ u1: 'done' }} />
        </Demo>
      </Section>
    </main>
  )
}
