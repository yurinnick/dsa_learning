import type { ArrayCell } from '../../components/visuals/ArrayStrip'
import type { HashBucket, HashEntryState, HashIncoming } from '../../components/visuals/HashTable'
import { hintTracker } from '../hints'
import type { LessonModel, RoundSpec, StatTile, TraceStep } from '../types'

export interface AHStep extends TraceStep {
  cells: ArrayCell[]
  buckets: HashBucket[]
  incoming?: HashIncoming
  prompt: string
  stats: StatTile[]
}

export interface AHModel extends LessonModel<AHStep> {
  /** Accessible name of the array picture and title of the table picture. */
  arrayLabel: string
  tableTitle: string
}

const BUCKETS = 5
/** Toy hash: small enough that collisions happen on screen. Negatives wrap to 0..4. */
export const hashOf = (x: number) => ((x % BUCKETS) + BUCKETS) % BUCKETS

const q = (s: string) => (s === '' ? '""' : s)

const stat = (label: string, value: number | string): StatTile => ({ label, value: String(value) })

type Mk = Partial<AHStep> & Pick<AHStep, 'line' | 'msg' | 'cells' | 'buckets'>
const mk = (o: Mk): AHStep => ({ decision: false, answer: null, prompt: '', stats: [], ...o })

/** Shortens a long list for a code note: first 6 items, then an ellipsis. */
const short = (items: (string | number)[]) =>
  items.length <= 6 ? items.join(', ') : `${items.slice(0, 6).join(', ')}, ...`
const tf = (b: boolean) => (b ? 'True' : 'False')

const roundsFor = (labels: string[], todo: string[], byLine: Record<number, number>): RoundSpec<AHStep> => ({
  labels,
  todo,
  phase: (s) => byLine[s.line],
})

const statsOf = (steps: AHStep[]) => (i: number) => steps[i].stats

/** What sits in the bucket a key hashes to, as a sentence fragment for collision explanations. */
function bucketNote(buckets: HashBucket[], key: number, hit: boolean) {
  const b = hashOf(key)
  const keys = buckets[b].entries.map((e) => e.key)
  if (keys.length === 0) return `Bucket ${b} is empty`
  if (hit) {
    const others = keys.filter((k) => k !== String(key))
    return others.length === 0
      ? `Bucket ${b} holds only ${key}`
      : `Bucket ${b} holds ${keys.join(', ')}; ${others.join(', ')} ${others.length === 1 ? 'is a different key' : 'are different keys'} with the same bucket number`
  }
  return keys.length === 1
    ? `Bucket ${b} holds ${keys[0]}, which has the same bucket number but is a different key`
    : `Bucket ${b} holds ${keys.join(', ')}, which have the same bucket number but are different keys`
}

/** Negative numbers in parentheses so "12 - (-6)" stays readable. */
const par = (n: number) => (n < 0 ? `(${n})` : String(n))

const hashBuckets = (m: Map<number, number | undefined>, states: Record<string, HashEntryState> = {}): HashBucket[] => {
  const bs: HashBucket[] = Array.from({ length: BUCKETS }, () => ({ entries: [] }))
  for (const [k, v] of m) bs[hashOf(k)].entries.push({ key: String(k), value: v, state: states[String(k)] })
  return bs
}

// ---------------------------------------------------------------- Two Sum (LC 1)

interface TwoSumInput { label: string; nums: number[]; target: number }

const TWO_SUM: TwoSumInput[] = [
  { label: 'Pair, collisions', nums: [8, 3, 14, -6, 7, 5], target: 12 },
  { label: 'Duplicate values', nums: [2, 2, 9, 5], target: 7 },
  { label: 'No solution', nums: [1, 4, 6, 9, 13, 2], target: 30 },
  { label: 'One element', nums: [5], target: 10 },
]
export const twoSumPresets = TWO_SUM.map((x) => x.label)

/** Independent O(n^2) check: the smallest j that has some i < j with nums[i] + nums[j] == target. */
function bruteTwoSum(nums: number[], target: number): number {
  for (let j = 0; j < nums.length; j++)
    for (let i = 0; i < j; i++) if (nums[i] + nums[j] === target) return j
  return -1
}

export function twoSumModel(preset: number, custom: number): AHModel {
  const { nums, target } = preset >= 0 ? TWO_SUM[preset] : { nums: TWO_SUM[0].nums, target: custom }
  const steps: AHStep[] = []
  const seen = new Map<number, number>()
  const note = hintTracker()
  const seenText = () => `seen: {${short([...seen].map(([k, v]) => `${k}: ${v}`))}}`
  let lookups = 0
  let found: [number, number] | null = null

  const push = (i: number, o: Omit<Mk, 'cells' | 'buckets'> & {
    need?: number; states?: Record<string, HashEntryState>; inMap?: number
  }) => {
    const cells: ArrayCell[] = nums.map((v, k) => ({
      value: String(v),
      state: found && (k === found[0] || k === found[1]) ? 'answer' : k === i ? 'hot' : k < i ? 'soft' : 'plain',
      pointers: k === i ? [{ name: 'i', hot: true }] : [],
      tag: k === i && o.need !== undefined ? `need ${o.need}` : undefined,
      tagHot: true,
    }))
    steps.push(mk({
      ...o,
      cells,
      buckets: hashBuckets(seen, o.states),
      stats: [stat('LOOKUPS', lookups), stat('MAP SIZE', seen.size), stat('PAIRS A NESTED LOOP WOULD HAVE TRIED', ((c) => (c * (c + 1)) / 2)(Math.min(Math.max(i, 0), nums.length - 1)))],
    }))
  }

  push(-1, { line: 1, hints: note({ 1: seenText() }), msg: `Start with an empty map seen. It will remember each value and the index where it appeared. Target is ${target}.` })
  for (let i = 0; i < nums.length; i++) {
    const x = nums[i]
    const need = target - x
    push(i, { line: 2, hints: note({ 2: `x: ${x}, i: ${i}` }, true), msg: `Take x = ${x} at index ${i}. Everything before index ${i} is already in the map.` })
    push(i, {
      line: 3, need, hints: note({ 3: `need: ${need}` }), incoming: { key: String(need), label: 'look up', bucket: hashOf(need) },
      msg: `x needs a partner of ${target} - ${par(x)} = ${need}. Hash ${need} to bucket ${hashOf(need)} to find out if it appeared earlier.`,
    })
    lookups++
    const hit = seen.get(need)
    const snap = hashBuckets(seen)
    push(i, {
      line: 4, need, hints: note({ 4: `need in seen: ${tf(hit !== undefined)}` }), incoming: { key: String(need), label: 'look up', bucket: hashOf(need) }, decision: true, answer: hit === undefined ? 'miss' : 'hit',
      prompt: `Predict: is ${need} already in the map?`,
      states: hit === undefined ? undefined : { [need]: 'hit' },
      msg: hit === undefined
        ? `${bucketNote(snap, need, false)}, so ${need} is not in the map. No earlier element pairs with ${x}.`
        : `${bucketNote(snap, need, true)}. The key ${need} being looked up is there (index ${hit}). ${need} + ${x} = ${target}.`,
    })
    if (hit !== undefined) {
      found = [hit, i]
      push(i, {
        line: 5, need, hints: note({ 5: `return: [${hit}, ${i}]` }), states: { [need]: 'hit' },
        msg: `Return [${hit}, ${i}]. The lookup happens before the insert, so an element can never pair with itself.`,
      })
      break
    }
    const replaced = seen.get(x)
    seen.set(x, i)
    push(i, {
      line: 6, hints: note({ 6: `seen[${x}]: ${i}` }), incoming: { key: String(x), label: 'insert', bucket: hashOf(x) }, states: { [x]: 'new' },
      msg: `Remember seen[${x}] = ${i} in bucket ${hashOf(x)}${replaced === undefined ? '' : `, replacing the earlier index ${replaced}`}, so later elements can look ${x} up quickly.`,
    })
  }
  if (!found) {
    push(nums.length, { line: 7, hints: note({ 7: 'return: []' }, true), msg: `Every element was checked and none had its partner earlier, so there is no pair that sums to ${target}. Return [].` })
  }

  const brute = bruteTwoSum(nums, target)
  const ok = found
    ? brute === found[1] && nums[found[0]] + nums[found[1]] === target && found[0] < found[1]
    : brute === -1
  return {
    steps,
    rounds: roundsFor(['TAKE', 'NEED', 'CHECK', 'STORE'],
      ['', 'Work out which partner it needs.', 'Look the partner up in the map.', 'Remember x for later elements.'],
      { 2: 0, 3: 1, 4: 2, 6: 3 }),
    arrayLabel: 'nums',
    tableTitle: 'seen (value : index)',
    code: [
      'def two_sum(nums, target):',
      '    seen = {}',
      '    for i, x in enumerate(nums):',
      '        need = target - x',
      '        if need in seen:',
      '            return [seen[need], i]',
      '        seen[x] = i',
      '    return []',
    ],
    fileName: 'two_sum.py',
    problem: `nums = [${nums.join(', ')}]   target = ${target}`,
    status: () => ({ invariant: 'invariant: seen holds every value before the current index, so one lookup replaces a scan' }),
    stats: statsOf(steps),
    legend: [
      { label: 'Handled earlier (in the map)', kind: 'soft' },
      { label: 'Current', kind: 'hot' },
      { label: 'Answer pair', kind: 'answer' },
      { label: 'Lookup hit (table)', kind: 'done' },
    ],
    verify: {
      ok,
      text: ok ? `Matches brute force: ${found ? `pair at [${found}]` : 'no pair exists'}` : 'Does not match brute force',
      note: 'Checked against a nested loop over every pair (i < j) on every run.',
    },
  }
}

// ---------------------------------------------------------------- Group Anagrams (LC 49)

const ANAGRAMS: { label: string; words: string[] }[] = [
  { label: 'Classic', words: ['eat', 'tea', 'tan', 'ate', 'nat', 'bat'] },
  { label: 'All one group', words: ['abc', 'cab', 'bca', 'acb', 'cba'] },
  { label: 'No anagrams', words: ['ab', 'cd', 'ef', 'gh'] },
  { label: 'Empty strings, repeats', words: ['', 'a', '', 'a', 'ba', 'ab'] },
]
export const anagramPresets = ANAGRAMS.map((x) => x.label)

const sortedKey = (w: string) => [...w].sort().join('')

/** Independent grouping: compare letter counts pairwise against each group's first member. */
function bruteGroups(words: string[]): number[][] {
  const counts = (w: string) => {
    const c = new Array<number>(128).fill(0)
    for (const ch of w) c[ch.charCodeAt(0)]++
    return c.join(',')
  }
  const groups: number[][] = []
  words.forEach((w, i) => {
    const g = groups.find((m) => counts(words[m[0]]) === counts(w))
    if (g) g.push(i)
    else groups.push([i])
  })
  return groups
}

export function anagramModel(preset: number): AHModel {
  const { words } = ANAGRAMS[Math.max(preset, 0)]
  const steps: AHStep[] = []
  const groups = new Map<string, number[]>()
  const keyOfIndex: string[] = []
  let placed = 0
  const note = hintTracker()
  const listText = (k: string) => `[${short(groups.get(k)!.map((n) => q(words[n])))}]`

  const bucketsNow = (newKey?: string): HashBucket[] =>
    [...groups].map(([k, idx]) => ({
      index: q(k),
      entries: idx.map((n, j) => ({
        key: q(words[n]),
        state: k === newKey && j === idx.length - 1 ? 'new' : undefined,
      })),
    }))
  const bucketPos = (k: string) => [...groups.keys()].indexOf(k)

  const push = (i: number, o: Omit<Mk, 'cells' | 'buckets'> & { newKey?: string }) => {
    const cells: ArrayCell[] = words.map((w, k) => ({
      value: q(w),
      state: k === i ? 'hot' : k < i ? 'soft' : 'plain',
      pointers: k === i ? [{ name: 'w', hot: true }] : [],
      tag: k <= i ? q(keyOfIndex[k]) : undefined,
      tagHot: k === i,
    }))
    const sizes = [...groups.values()].map((g) => g.length)
    steps.push(mk({
      ...o,
      cells,
      buckets: bucketsNow(o.newKey),
      stats: [stat('WORDS PLACED', placed), stat('GROUPS', groups.size), stat('LARGEST GROUP', Math.max(0, ...sizes))],
    }))
  }

  push(-1, { line: 1, hints: note({ 1: 'groups: {}' }), msg: 'Start with no groups. Each group will be a bucket labelled by its canonical key, the word with its letters sorted.' })
  words.forEach((w, i) => {
    const key = sortedKey(w)
    keyOfIndex[i] = key
    push(i, { line: 2, hints: note({ 2: `w: ${q(w)}` }, true), msg: `Take the word ${q(w)}.` })
    const exists = groups.has(key)
    push(i, {
      line: 3, hints: note({ 3: `key: ${q(key)}` }), incoming: { key: q(key), label: 'key', bucket: exists ? bucketPos(key) : undefined },
      msg: `Sort its letters to get the key ${q(key)}. Any anagram of ${q(w)} sorts to exactly this key.`,
    })
    push(i, {
      line: 4, hints: note({ 4: `key not in groups: ${tf(!exists)}` }), decision: true, answer: exists ? 'join' : 'new', prompt: `Predict: does a group for key ${q(key)} exist yet?`,
      incoming: { key: q(key), label: 'key', bucket: exists ? bucketPos(key) : undefined },
      msg: exists ? `Key ${q(key)} is already a bucket, so ${q(w)} belongs with an earlier anagram.` : `No bucket has key ${q(key)} yet, so ${q(w)} starts a new group.`,
    })
    if (!exists) {
      groups.set(key, [])
      push(i, { line: 5, hints: note({ 5: `groups[${q(key)}]: []` }), incoming: { key: q(key), label: 'key', bucket: bucketPos(key) }, msg: `Create an empty list for key ${q(key)}.` })
    }
    groups.get(key)!.push(i)
    placed++
    push(i, {
      line: 6, hints: note({ 6: `groups[${q(key)}]: ${listText(key)}` }), newKey: key, incoming: { key: q(key), label: 'key', bucket: bucketPos(key) },
      msg: `Append ${q(w)} to the group ${q(key)}. Group size is now ${groups.get(key)!.length}.`,
    })
  })
  push(words.length, { line: 7, hints: note({ 7: `return: ${groups.size} list${groups.size === 1 ? '' : 's'}` }, true), msg: `All words placed. Return the ${groups.size} bucket${groups.size === 1 ? '' : 's'} as lists.` })

  const traced = [...groups.values()]
  const brute = bruteGroups(words)
  const ok = JSON.stringify(traced) === JSON.stringify(brute)
  return {
    steps,
    rounds: roundsFor(['SORT', 'CHECK', 'CREATE', 'ADD'],
      ['', 'Is there a group for this key yet?', 'Make an empty group if the key is new.', 'Append the word to its group.'],
      { 3: 0, 4: 1, 5: 2, 6: 3 }),
    arrayLabel: 'words',
    tableTitle: 'groups (sorted key : words)',
    code: [
      'def group_anagrams(words):',
      '    groups = {}',
      '    for w in words:',
      "        key = ''.join(sorted(w))",
      '        if key not in groups:',
      '            groups[key] = []',
      '        groups[key].append(w)',
      '    return list(groups.values())',
    ],
    fileName: 'group_anagrams.py',
    problem: `words = [${words.map((w) => `"${w}"`).join(', ')}]`,
    status: () => ({ invariant: 'invariant: two words share a bucket exactly when they have the same letters' }),
    stats: statsOf(steps),
    legend: [
      { label: 'Placed (key under word)', kind: 'soft' },
      { label: 'Current word', kind: 'hot' },
    ],
    verify: {
      ok,
      text: ok ? `Matches brute force: ${traced.length} group${traced.length === 1 ? '' : 's'}` : 'Does not match brute force',
      note: 'Checked against grouping by pairwise letter-count comparison, which never sorts.',
    },
  }
}

// ---------------------------------------------------------------- Longest Consecutive Sequence (LC 128)

const RUNS: { label: string; nums: number[] }[] = [
  { label: 'Classic', nums: [100, 4, 200, 1, 3, 2] },
  { label: 'Negatives, duplicates', nums: [0, -1, 1, 1, -2, 7, 8] },
  { label: 'No neighbours', nums: [9, 1, 5, 3] },
  { label: 'One element', nums: [5] },
]
export const runPresets = RUNS.map((x) => x.label)

/** Independent check: for every value, walk upward through the raw array with linear scans. */
function bruteLongest(nums: number[]): number {
  let best = 0
  for (const v of nums) {
    let len = 1
    while (nums.includes(v + len)) len++
    best = Math.max(best, len)
  }
  return best
}

export function runModel(preset: number): AHModel {
  const { nums } = RUNS[Math.max(preset, 0)]
  const order = [...new Set(nums)]
  const set = new Map<number, undefined>(order.map((v) => [v, undefined]))
  const steps: AHStep[] = []
  let lookups = 0
  let starts = 0
  let skipped: number[] = []
  let best: number[] = []
  let run: number[] = []
  const note = hintTracker([1, 2])
  const setText = () => `s: {${short(order)}}`

  const push = (x: number | null, y: number | null, o: Omit<Mk, 'cells' | 'buckets'> & { look?: number; hit?: boolean }) => {
    const cells: ArrayCell[] = order.map((v) => ({
      value: String(v),
      state: v === x || v === y ? 'hot' : run.includes(v) ? 'soft' : best.includes(v) ? 'answer' : skipped.includes(v) ? 'dim' : 'plain',
      pointers: [v === x && { name: 'x', hot: true }, v === y && y !== x && { name: 'y', hot: true }].filter((p): p is { name: string; hot: boolean } => !!p),
    }))
    steps.push(mk({
      ...o,
      cells,
      buckets: hashBuckets(set, o.look !== undefined && o.hit ? { [o.look]: 'hit' } : {}),
      incoming: o.look === undefined ? undefined : { key: String(o.look), label: 'look up', bucket: hashOf(o.look) },
      stats: [stat('BEST RUN', best.length), stat('SET LOOKUPS', lookups), stat('RUNS WALKED', starts), stat('STARTS SKIPPED', skipped.length)],
    }))
  }

  push(null, null, { line: 1, hints: note({ 1: setText() }), msg: `Put all ${nums.length} numbers in a set${order.length < nums.length ? ` (duplicates collapse to ${order.length} values)` : ''}. Membership tests now cost O(1).` })
  push(null, null, { line: 2, hints: note({ 2: 'best: 0' }), msg: 'Best run so far is 0.' })
  for (const x of order) {
    run = []
    push(x, null, { line: 3, hints: note({ 3: `x: ${x}` }, true), msg: `Consider x = ${x}.` })
    lookups++
    const hasPrev = set.has(x - 1)
    push(x, null, {
      line: 4, hints: note({ 4: `x - 1 in s: ${tf(hasPrev)}` }), look: x - 1, hit: hasPrev, decision: true, answer: hasPrev ? 'skip' : 'start',
      prompt: `Predict: is ${x - 1} in the set?`,
      msg: hasPrev
        ? `${x - 1} is in the set, so ${x} is in the middle of a run. The run is counted from its smallest member.`
        : `${x - 1} is not in the set, so nothing sits below ${x}: it is the first number of a run.`,
    })
    if (hasPrev) {
      skipped = [...skipped, x]
      push(x, null, { line: 5, hints: note({ 5: `skip ${x}` }), msg: `Skip ${x}. Starting here would re-walk numbers that a lower start already covers.` })
      continue
    }
    starts++
    let y = x
    run = [x]
    push(x, y, { line: 6, hints: note({ 6: `y: ${x}` }), msg: `Start a run at y = ${x}.` })
    for (;;) {
      lookups++
      const hasNext = set.has(y + 1)
      push(x, y, {
        line: 7, hints: note({ 7: `y + 1 in s: ${tf(hasNext)}` }), look: y + 1, hit: hasNext, decision: true, answer: hasNext ? 'extend' : 'stop',
        prompt: `Predict: is ${y + 1} in the set?`,
        msg: hasNext ? `${y + 1} is in the set, so the run continues.` : `${y + 1} is not in the set, so the run ends at ${y}.`,
      })
      if (!hasNext) break
      y++
      run = [...run, y]
      push(x, y, { line: 8, hints: note({ 8: `y: ${y}`, 6: undefined }), msg: `Extend the run to y = ${y}. It now has ${y - x + 1} numbers.` })
    }
    const len = y - x + 1
    const prev = best.length
    if (len > prev) best = run
    run = []
    push(x, y, {
      line: 9,
      hints: note({ 9: `best: ${best.length}`, 2: `best: ${best.length}` }),
      msg: len > prev ? `Run ${x}..${y} has ${len} numbers, more than the previous best of ${prev}, so best = ${len}.` : `Run ${x}..${y} has ${len}, which does not beat the best of ${prev}.`,
    })
  }
  push(null, null, { line: 10, hints: note({ 10: `return: ${best.length}` }, true), msg: `Every start was tried. Return ${best.length}. Each number was walked at most once, so the work is O(n).` })

  const brute = bruteLongest(nums)
  const ok = best.length === brute
  return {
    steps,
    rounds: roundsFor(['ASK', 'ACT'], ['', 'Act on the answer.'], { 4: 0, 5: 1, 6: 1, 7: 0, 8: 1 }),
    arrayLabel: 'distinct numbers in first-seen order (Python may visit a set in another order; the answer is the same)',
    tableTitle: 'set s',
    code: [
      'def longest_consecutive(nums):',
      '    s = set(nums)',
      '    best = 0',
      '    for x in s:',
      '        if x - 1 in s:',
      '            continue',
      '        y = x',
      '        while y + 1 in s:',
      '            y += 1',
      '        best = max(best, y - x + 1)',
      '    return best',
    ],
    fileName: 'longest_consecutive.py',
    problem: `nums = [${nums.join(', ')}]`,
    status: () => ({ invariant: 'invariant: only a number with no x - 1 in the set may start a run' }),
    stats: statsOf(steps),
    legend: [
      { label: 'Current run', kind: 'soft' },
      { label: 'x and y', kind: 'hot' },
      { label: 'Skipped start', kind: 'dim' },
      { label: 'Best run', kind: 'answer' },
      { label: 'Lookup hit (table)', kind: 'done' },
    ],
    verify: {
      ok,
      text: ok ? `Matches brute force: longest run is ${brute}` : 'Does not match brute force',
      note: 'Checked against walking upward from every value with linear membership scans.',
    },
  }
}
