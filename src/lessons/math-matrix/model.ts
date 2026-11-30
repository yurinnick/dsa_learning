import type { GridCell, GridOutline } from '../../components/visuals/Grid'
import { hintTracker } from '../hints'
import type { LessonModel, RoundSpec, StatTile, TraceStep } from '../types'

export interface MatrixStep extends TraceStep {
  cells: GridCell[][]
  outlines: GridOutline[]
  caption: string
  /** The line under the picture: result so far, flags. */
  label: string
  tiles: StatTile[]
  /** Row of the round this step belongs to (undefined: plain message bar). */
  ph?: number
}

const roundsOf = (labels: string[], todo1: string): RoundSpec<MatrixStep> => ({
  labels, todo: ['', todo1], phase: (s) => s.ph,
})

export interface MatrixModel extends LessonModel<MatrixStep> {
  /** Final matrix (rotate, zeroes) or the spiral reading order. */
  result: number[][] | number[]
}

type Pos = [number, number]

const clamp = (v: number, lo: number, hi: number) => Math.max(lo, Math.min(hi, v))
const sequence = (R: number, C: number) => Array.from({ length: R }, (_, r) => Array.from({ length: C }, (_, c) => r * C + c + 1))
const copy = (m: number[][]) => m.map((row) => [...row])
const show = (m: number[][]) => `[${m.map((row) => `[${row.join(', ')}]`).join(', ')}]`
/** At most 6 items, then an ellipsis, so long lists stay readable in a hint. */
const brief = (a: number[]) => (a.length <= 6 ? `[${a.join(', ')}]` : `[${a.slice(0, 6).join(', ')}, ...]`)
const py = (b: boolean) => (b ? 'True' : 'False')
const same = (a: unknown, b: unknown) => JSON.stringify(a) === JSON.stringify(b)

const paint = (m: number[][], state: (r: number, c: number) => GridCell['state']): GridCell[][] =>
  m.map((row, r) => row.map((value, c) => ({ value, state: state(r, c) })))

const verdict = (ok: boolean, what: string): MatrixModel['verify'] => ({
  ok,
  text: ok ? `Matches ${what}` : `Does not match ${what}`,
  note: `The trace is checked against ${what} on every run.`,
})

type Draft = Omit<MatrixStep, 'decision' | 'answer'> & Partial<Pick<MatrixStep, 'decision' | 'answer'>>
const finish = (d: Draft): MatrixStep => ({ decision: false, answer: null, ...d })

// ---------------------------------------------------------------- rotate (LC 48)

export const rotatePresets = ['3 x 3', '4 x 4', '2 x 2', '1 x 1 (nothing to do)']
const ROTATE_SIZES = [3, 4, 2, 1]

const ROTATE_CODE = [
  'def rotate(m):',
  '    n = len(m)',
  '    for i in range(n):',
  '        for j in range(i + 1, n):',
  '            m[i][j], m[j][i] = m[j][i], m[i][j]',
  '    for row in m:',
  '        for l in range(n // 2):',
  '            row[l], row[n - 1 - l] = row[n - 1 - l], row[l]',
  '    return m',
]

/** LC 48: transpose across the main diagonal, then reverse every row. */
export function rotateFor(input: number[][]): MatrixModel {
  const n = input.length
  const m = copy(input)
  const steps: MatrixStep[] = []
  const placed = new Set<number>()
  let swaps = 0
  let caption = 'transpose'
  let row = -1
  const total = (n * (n - 1)) / 2 + n * Math.floor(n / 2)

  const note = hintTracker([1, 2, 5])
  const snap = (line: number, msg: string, hints: Record<number, string | undefined>, reset: boolean, ph: number | undefined, cur: Pos[] = []) => steps.push(finish({
    line, msg, caption, ph, hints: note(hints, reset),
    cells: paint(m, (r, c) => (cur.some(([a, b]) => a === r && b === c) ? 'current' : placed.has(r * n + c) ? 'visited' : undefined)),
    outlines: row >= 0 ? [{ r0: row, c0: 0, r1: row, c1: n - 1, label: 'row being reversed' }] : [],
    label: caption === 'transpose' ? 'step 1: reflect across the main diagonal' : caption === 'reverse rows' ? 'step 2: mirror each row left to right' : 'rotated 90 degrees clockwise',
    tiles: [
      { label: 'SWAPS SO FAR', value: String(swaps) },
      { label: 'SWAPS NEEDED', value: String(total) },
      { label: 'EXTRA MEMORY', value: 'O(1)' },
    ],
  }))

  snap(1, `The matrix is ${n} x ${n}. We rotate in place with two reflections instead of moving every cell along a 4-cycle.`, { 1: `n: ${n}` }, false, undefined)
  for (let i = 0; i < n; i++) {
    snap(2, i < n - 1
      ? `Row ${i}: swap each m[${i}][j] with its mirror m[j][${i}] for j > ${i}. Only cells above the diagonal start a swap, so no pair is swapped twice.`
      : `Row ${i}: there is nothing right of the diagonal here, so every pair is already done.`, { 2: `i: ${i}` }, true, 0)
    for (let j = i + 1; j < n; j++) {
      const first = j === i + 1
      ;[m[i][j], m[j][i]] = [m[j][i], m[i][j]]
      placed.add(i * n + j).add(j * n + i)
      swaps++
      snap(4, `Swap m[${i}][${j}] and m[${j}][${i}]. Each entry now sits where it would after reflecting across the diagonal.`,
        { 3: `j: ${j}`, 4: `m[${i}][${j}], m[${j}][${i}]: ${m[i][j]}, ${m[j][i]}` }, true, first ? 1 : undefined, [[i, j], [j, i]])
    }
  }
  placed.clear()
  caption = 'reverse rows'
  for (row = 0; row < n; row++) {
    snap(5, `Row ${row}: reverse it. Transposing turned columns into rows, and reversing each row moves the old top row to the right edge and the old bottom row to the left edge, which is a clockwise turn.`, { 2: undefined, 5: `row: m[${row}]` }, true, 0)
    if (n < 2) snap(6, 'range(n // 2) is empty for n = 1, so there is no pair to swap.', { 6: 'range(0): empty' }, false, 1)
    for (let l = 0; l < Math.floor(n / 2); l++) {
      const r = n - 1 - l
      const first = l === 0
      ;[m[row][l], m[row][r]] = [m[row][r], m[row][l]]
      placed.add(row * n + l).add(row * n + r)
      swaps++
      snap(7, `Swap row[${l}] and row[${r}]: the outermost unswapped pair trades places, working inward.`,
        { 6: `l: ${l}`, 7: `row[${l}], row[${r}]: ${m[row][l]}, ${m[row][r]}` }, true, first ? 1 : undefined, [[row, l], [row, r]])
    }
  }
  row = -1
  caption = 'rotated'
  for (let r = 0; r < n; r++) for (let c = 0; c < n; c++) placed.add(r * n + c)
  snap(8, 'Done: the matrix has been rotated 90 degrees clockwise using only swaps.', { 8: 'return: rotated m' }, true, undefined)

  // Direct index formula: the cell at (i, j) lands at (j, n - 1 - i).
  const expected = input.map((_, i) => input.map((__, j) => input[n - 1 - j][i]))
  return {
    steps, code: ROTATE_CODE, fileName: 'rotate.py', result: m,
    problem: `m = ${show(input)}`,
    status: (s) => ({ label: s.label, invariant: 'invariant: every swap is its own inverse pair, so cells are only permuted, never lost' }),
    stats: (i) => steps[i].tiles,
    legend: [{ label: 'Swapping now', kind: 'hot' }, { label: 'Already swapped', kind: 'answer' }, { label: 'Row being reversed', kind: 'line' }],
    verify: verdict(same(m, expected), 'the index formula out[i][j] = in[n-1-j][i]'),
    rounds: roundsOf(['ROW', 'SWAP'], 'Swap the first pair of this row.'),
  }
}

export function rotateModel(preset: number, custom: number): MatrixModel {
  const n = preset >= 0 ? ROTATE_SIZES[preset] : clamp(custom, 1, 6)
  return rotateFor(sequence(n, n))
}

// ---------------------------------------------------------------- spiral (LC 54)

export const spiralPresets = ['3 x 4', '4 x 4', '1 x 4 (one row)', '4 x 1 (one column)']
const SPIRAL_SIZES: Pos[] = [[3, 4], [4, 4], [1, 4], [4, 1]]

const SPIRAL_CODE = [
  'def spiral(m):',
  '    res = []',
  '    top, bot, left, right = 0, len(m) - 1, 0, len(m[0]) - 1',
  '    while top <= bot and left <= right:',
  '        for c in range(left, right + 1):',
  '            res.append(m[top][c])',
  '        top += 1',
  '        for r in range(top, bot + 1):',
  '            res.append(m[r][right])',
  '        right -= 1',
  '        if top <= bot:',
  '            for c in range(right, left - 1, -1):',
  '                res.append(m[bot][c])',
  '            bot -= 1',
  '        if left <= right:',
  '            for r in range(bot, top - 1, -1):',
  '                res.append(m[r][left])',
  '            left += 1',
  '    return res',
]

/** LC 54: read the outer layer clockwise, then shrink the four bounds. */
export function spiralFor(m: number[][]): MatrixModel {
  const R = m.length, C = m[0].length
  const steps: MatrixStep[] = []
  const res: number[] = []
  const seen = new Set<number>()
  let top = 0, bot = R - 1, left = 0, right = C - 1

  const note = hintTracker([2])
  const snap = (line: number, msg: string, hints: Record<number, string>, ph: number | undefined, cur?: Pos, decision?: { answer: string }, reset = false) => steps.push(finish({
    line, msg, caption: 'spiral', ph, hints: note(hints, reset), ...decision && { decision: true, answer: decision.answer },
    cells: paint(m, (r, c) => (cur && cur[0] === r && cur[1] === c ? 'current' : seen.has(r * C + c) ? 'visited' : undefined)),
    outlines: top <= bot && left <= right ? [{ r0: top, c0: left, r1: bot, c1: right, label: 'unread bounds' }] : [],
    label: `res = [${res.join(', ')}]`,
    tiles: [
      { label: 'CELLS READ', value: `${res.length} of ${R * C}` },
      { label: 'ROWS top..bot', value: top <= bot ? `${top}..${bot}` : 'empty' },
      { label: 'COLS left..right', value: left <= right ? `${left}..${right}` : 'empty' },
    ],
  }))
  /** One edge of the layer: the loop header step when the range is empty, otherwise one step per cell. */
  const edge = (headerLine: number, readLine: number, cells: Pos[], name: string, emptyWhy: string, byCol: boolean) => {
    if (!cells.length) return snap(headerLine, `The range for the ${name} is empty (${emptyWhy}), so nothing is read.`, { [headerLine]: 'range: empty' }, 0)
    for (const [r, c] of cells) {
      res.push(m[r][c])
      seen.add(r * C + c)
      snap(readLine, `Read m[${r}][${c}] = ${m[r][c]} on the ${name}.`, { [headerLine]: byCol ? `c: ${c}` : `r: ${r}`, [readLine]: `res: ${brief(res)}` }, 0, [r, c])
    }
  }
  const span = (a: number, b: number) => Array.from({ length: Math.max(0, b - a + 1) }, (_, k) => a + k)

  snap(2, `Four bounds enclose the unread cells: rows ${top}..${bot}, columns ${left}..${right}. Every cell read is cut off by moving one bound inward.`, { 2: `top, bot, left, right: ${top}, ${bot}, ${left}, ${right}` }, undefined)
  while (top <= bot && left <= right) {
    snap(3, 'Both ranges are non-empty, so an unread layer remains.', { 3: 'top <= bot and left <= right: True' }, undefined, undefined, undefined, true)
    edge(4, 5, span(left, right).map((c): Pos => [top, c]), 'top edge', 'never empty here', true)
    top++
    snap(6, `The top row is finished: top becomes ${top}.`, { 6: `top: ${top}` }, 1)
    edge(7, 8, span(top, bot).map((r): Pos => [r, right]), 'right edge', `top ${top} is past bot ${bot}`, false)
    right--
    snap(9, `The right column is finished: right becomes ${right}.`, { 9: `right: ${right}` }, 1)
    const bottom = top <= bot
    snap(10, bottom
      ? (span(left, right).length ? `top (${top}) <= bot (${bot}): a distinct bottom row remains.` : `top (${top}) <= bot (${bot}) holds, so the loop runs, but its columns range is empty (right ${right} is left of left ${left}), so nothing is read.`)
      : `top (${top}) > bot (${bot}): the bottom row was just read as the top row. Skipping it avoids reading it backwards a second time.`, { 10: `top <= bot: ${py(bottom)}` }, undefined, undefined, { answer: bottom ? 'read' : 'skip' })
    if (bottom) {
      edge(11, 12, span(left, right).reverse().map((c): Pos => [bot, c]), 'bottom edge', `right ${right} is left of left ${left}`, true)
      bot--
      snap(13, `The bottom row is finished: bot becomes ${bot}.`, { 13: `bot: ${bot}` }, 1)
    }
    const leftCol = left <= right
    snap(14, leftCol
      ? (span(top, bot).length ? `left (${left}) <= right (${right}): a distinct left column remains.` : `left (${left}) <= right (${right}) holds, so the loop runs, but its rows range is empty (bot ${bot} is above top ${top}), so nothing is read.`)
      : `left (${left}) > right (${right}): the left column was just read as the right column. Skipping it avoids reading it upward a second time.`, { 14: `left <= right: ${py(leftCol)}` }, undefined, undefined, { answer: leftCol ? 'read' : 'skip' })
    if (leftCol) {
      edge(15, 16, span(top, bot).reverse().map((r): Pos => [r, left]), 'left edge', `bot ${bot} is above top ${top}`, false)
      left++
      snap(17, `The left column is finished: left becomes ${left}.`, { 17: `left: ${left}` }, 1)
    }
  }
  snap(3, `A bound has crossed its partner (rows ${top}..${bot}, columns ${left}..${right}), so no cell is left.`, { 3: 'top <= bot and left <= right: False' }, undefined, undefined, undefined, true)
  snap(18, `Return the ${res.length} values in clockwise order.`, { 18: `return: ${brief(res)}` }, undefined)

  // Independent check: walk with a heading and turn right at walls or already-read cells.
  const walked: number[] = []
  const used = m.map((row) => row.map(() => false))
  const heading: Pos[] = [[0, 1], [1, 0], [0, -1], [-1, 0]]
  let r = 0, c = 0, h = 0
  for (let k = 0; k < R * C; k++) {
    walked.push(m[r][c])
    used[r][c] = true
    const [nr, nc] = [r + heading[h][0], c + heading[h][1]]
    if (nr < 0 || nr >= R || nc < 0 || nc >= C || used[nr][nc]) h = (h + 1) % 4
    r += heading[h][0]
    c += heading[h][1]
  }
  return {
    steps, code: SPIRAL_CODE, fileName: 'spiral.py', result: res,
    problem: `m = ${show(m)}`,
    status: (s) => ({ label: s.label, invariant: 'invariant: the outlined rectangle holds exactly the cells not read yet' }),
    stats: (i) => steps[i].tiles,
    legend: [{ label: 'Unread bounds', kind: 'line' }, { label: 'Reading now', kind: 'hot' }, { label: 'Already read', kind: 'answer' }],
    verify: verdict(same(res, walked), 'a heading-and-turn walk that marks visited cells'),
    rounds: roundsOf(['READ', 'SHRINK'], 'When the edge is done, move that bound inward.'),
    options: [{ k: 'read', label: 'Read the bottom/left edge' }, { k: 'skip', label: 'Skip it' }],
  }
}

export function spiralModel(preset: number, custom: number): MatrixModel {
  const [R, C] = preset >= 0 ? SPIRAL_SIZES[preset] : [clamp(custom, 1, 6), clamp(custom, 1, 6)]
  return spiralFor(sequence(R, C))
}

// ---------------------------------------------------------------- set matrix zeroes (LC 73)

const ZERO_INPUTS: number[][][] = [
  [[1, 2, 3, 4], [5, 0, 7, 8], [9, 10, 11, 12]],
  [[1, 0, 3], [4, 5, 6], [7, 8, 9]],
  [[1, 2, 3], [4, 0, 6], [0, 8, 9]],
  [[1, 2], [3, 4]],
  [[0, 2, 3], [4, 5, 6], [7, 0, 9]],
]
export const zeroesPresets = ['Zero inside', 'Zero in the first row', 'Zero in column 0 and inside', 'No zeros', 'Zero in the corner']

const ZERO_CODE = [
  'def set_zeroes(m):',
  '    R, C = len(m), len(m[0])',
  '    row0 = any(m[0][c] == 0 for c in range(C))',
  '    col0 = any(m[r][0] == 0 for r in range(R))',
  '    for r in range(1, R):',
  '        for c in range(1, C):',
  '            if m[r][c] == 0:',
  '                m[r][0] = m[0][c] = 0',
  '    for r in range(1, R):',
  '        for c in range(1, C):',
  '            if m[r][0] == 0 or m[0][c] == 0:',
  '                m[r][c] = 0',
  '    if row0:',
  '        for c in range(C):',
  '            m[0][c] = 0',
  '    if col0:',
  '        for r in range(R):',
  '            m[r][0] = 0',
  '    return m',
]

/** LC 73: the first row and column double as the row and column "zero me" markers. */
export function zeroesFor(input: number[][]): MatrixModel {
  const R = input.length, C = input[0].length
  const m = copy(input)
  const steps: MatrixStep[] = []
  const zeroed = new Set<number>()
  let markers = 0
  let flags: string[] = []
  let phase = 'flags'
  let hot: GridOutline[] = []

  const note = hintTracker([1, 2, 3])
  const snap = (line: number, msg: string, hints: Record<number, string>, ph: number | undefined, cur?: Pos, decision?: { answer: string }, reset = false) => steps.push(finish({
    line, msg, caption: phase, ph, hints: note(hints, reset), ...decision && { decision: true, answer: decision.answer },
    cells: paint(m, (r, c) => (cur && cur[0] === r && cur[1] === c ? 'current' : zeroed.has(r * C + c) ? 'visited' : (r === 0 || c === 0) && m[r][c] === 0 ? 'frontier' : undefined)),
    outlines: hot,
    label: flags.length ? flags.join(', ') : 'flags not computed yet',
    tiles: [
      { label: 'MARKERS WRITTEN', value: String(markers) },
      { label: 'CELLS ZEROED', value: String(zeroed.size) },
      { label: 'EXTRA SPACE', value: '2 flags' },
    ],
  }))

  snap(1, `The matrix is ${R} x ${C}. Instead of two extra arrays, the first row and first column will record which rows and columns must be zeroed.`, { 1: `R, C: ${R}, ${C}` }, undefined)
  const row0 = input[0].includes(0)
  hot = [{ r0: 0, c0: 0, r1: 0, c1: C - 1, kind: 'hot', label: 'first row' }]
  flags = [`row0 = ${py(row0)}`]
  snap(2, `Before the markers overwrite the first row, remember whether it held a zero itself: row0 = ${py(row0)}.`, { 2: `row0: ${py(row0)}` }, undefined)
  const col0 = input.some((r) => r[0] === 0)
  hot = [{ r0: 0, c0: 0, r1: R - 1, c1: 0, kind: 'hot', label: 'first column' }]
  flags = [`row0 = ${py(row0)}`, `col0 = ${py(col0)}`]
  snap(3, `Same for the first column: col0 = ${py(col0)}. Without these flags a marker could not be told from an original zero.`, { 3: `col0: ${py(col0)}` }, undefined)
  hot = []

  phase = 'record markers'
  for (let r = 1; r < R; r++) {
    for (let c = 1; c < C; c++) {
      const look = { 4: `r: ${r}`, 5: `c: ${c}`, 6: `m[${r}][${c}] == 0: ${py(m[r][c] === 0)}` }
      if (m[r][c] !== 0) { snap(6, `m[${r}][${c}] = ${m[r][c]} is not zero: nothing to record.`, look, 0, [r, c], undefined, true); continue }
      snap(6, `m[${r}][${c}] is zero, so row ${r} and column ${c} must become zero.`, look, 0, [r, c], undefined, true)
      m[r][0] = m[0][c] = 0
      markers += 2
      snap(7, `Write the request into the margins: m[${r}][0] = 0 and m[0][${c}] = 0. Reading ahead is safe because only the first row and column are written.`, { 7: `m[${r}][0], m[0][${c}]: ${m[r][0]}, ${m[0][c]}` }, 1, [r, c])
    }
  }
  phase = 'apply markers'
  for (let r = 1; r < R; r++) {
    for (let c = 1; c < C; c++) {
      const asked = m[r][0] === 0 || m[0][c] === 0
      hot = [{ r0: r, c0: 0, r1: r, c1: 0, kind: 'hot', label: 'row marker' }, { r0: 0, c0: c, r1: 0, c1: c, kind: 'hot', label: 'column marker' }]
      snap(10, asked ? `Marker m[${r}][0] = ${m[r][0]} or m[0][${c}] = ${m[0][c]} is zero, so m[${r}][${c}] must become zero.` : `Markers m[${r}][0] = ${m[r][0]} and m[0][${c}] = ${m[0][c]} are both nonzero, so m[${r}][${c}] stays.`, { 8: `r: ${r}`, 9: `c: ${c}`, 10: `m[${r}][0] == 0 or m[0][${c}] == 0: ${py(asked)}` }, 0, [r, c], { answer: asked ? 'zero' : 'keep' }, true)
      if (asked) {
        m[r][c] = 0
        zeroed.add(r * C + c)
        snap(11, `Set m[${r}][${c}] = 0.`, { 11: `m[${r}][${c}]: 0` }, 1, [r, c])
      }
    }
  }
  hot = []
  phase = 'first row and column'
  snap(12, row0 ? 'row0 is True: the first row held a zero originally, so it must be zeroed.' : 'row0 is False: the first row held no zero originally, so it is not zeroed. Any zeros in it are column markers, already applied.', { 12: `row0: ${py(row0)}` }, undefined, undefined, { answer: row0 ? 'zero' : 'keep' }, true)
  if (row0) {
    for (let c = 0; c < C; c++) { m[0][c] = 0; zeroed.add(c) }
    snap(14, 'Zero the whole first row.', { 13: 'c: 0..' + (C - 1), 14: 'm[0][c]: 0' }, undefined)
  }
  snap(15, col0 ? 'col0 is True: the first column held a zero originally, so it must be zeroed.' : 'col0 is False: the first column keeps its values.', { 15: `col0: ${py(col0)}` }, undefined, undefined, { answer: col0 ? 'zero' : 'keep' })
  if (col0) {
    for (let r = 0; r < R; r++) { m[r][0] = 0; zeroed.add(r * C) }
    snap(17, 'Zero the whole first column.', { 16: 'r: 0..' + (R - 1), 17: 'm[r][0]: 0' }, undefined)
  }
  phase = 'done'
  snap(18, 'Done: every row and column that held an original zero is now zero, using O(1) extra space.', { 18: 'return: m' }, undefined, undefined, undefined, true)

  // Independent check: collect the original zero rows and columns in sets (O(R + C) space).
  const zr = new Set<number>(), zc = new Set<number>()
  input.forEach((row, r) => row.forEach((v, c) => { if (v === 0) { zr.add(r); zc.add(c) } }))
  const expected = input.map((row, r) => row.map((v, c) => (zr.has(r) || zc.has(c) ? 0 : v)))
  return {
    steps, code: ZERO_CODE, fileName: 'set_zeroes.py', result: m,
    problem: `m = ${show(input)}`,
    status: (s) => ({ label: s.label, invariant: 'invariant: a zero in the first row or column means "zero this column or row", and the flags remember the margins themselves' }),
    stats: (i) => steps[i].tiles,
    legend: [{ label: 'Checking', kind: 'hot' }, { label: 'Zero in the first row or column', kind: 'warm' }, { label: 'Zeroed', kind: 'answer' }],
    verify: verdict(same(m, expected), 'a version that stores the zero rows and columns in sets'),
    rounds: roundsOf(['CHECK', 'WRITE'], 'Write the result if needed.'),
    options: [{ k: 'zero', label: 'Make it zero' }, { k: 'keep', label: 'Keep it' }],
  }
}

export function zeroesModel(preset: number): MatrixModel {
  return zeroesFor(ZERO_INPUTS[Math.max(0, preset)])
}
