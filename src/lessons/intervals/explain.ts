import type { LessonExplainer } from '../types'

export const explainer: LessonExplainer = {
  idea: {
    title: 'Sort by start, then sweep once from left to right',
    intro: 'An **interval** is a stretch on a line with a start and an end, like a meeting from 1 to 3. Problems about intervals ask things like "which of these overlap?" or "how many are happening at once?". Comparing every pair is slow and messy. The key insight is that order removes the mess: once the intervals are sorted by start, any interval that overlaps the stretch you have built so far must come right after it, so one pass over the list is enough.',
  },
  analogy: {
    title: 'Think of trips on a wall calendar',
    body: [
      'Picture a wall calendar and a pile of coloured strips, each strip covering the days of one trip. You want to list the separate stretches of days when you are away. You put the strips in order of departure day and lay them down one by one.',
      'The strip you are currently extending is the **open run** (the stretch you are building). The next strip either starts before the open run ends, so you stick it on and the run grows, or starts after, so you begin a new run. For the room-booking version, picture a doorman with a clicker, where each meeting needs its own room: press +1 when a meeting starts and -1 when it ends. The highest number the clicker ever shows is the number of rooms you need.',
    ],
  },
  how: {
    title: 'How it works',
    steps: [
      'To merge: sort the intervals by their start. Put the first one in the output list `out`. It is the open run, and its end is `out[-1][1]`.',
      'Take the next interval, with start `s` and end `e`. If `s` is at most the open run\'s end `out[-1][1]`, they overlap or touch, so set the run\'s end to `max(end, e)`. The `max` matters because the new interval may sit entirely inside the run.',
      'If `s` is greater than the run\'s end, there is a gap. Nothing later starts earlier than `s`, so the old run is finished. Add `[s, e]` to the output as a new open run.',
      'To count rooms: turn every meeting into two **events**, a +1 at its start and a -1 at its end. Sort the events by time. At the same time, put -1 first, so a meeting that ends at 3 frees its room for one that starts at 3.',
      'Walk through the events, adding each one to `rooms`. The largest value `rooms` ever reaches is the answer, stored in `best`.',
    ],
  },
  when: {
    title: 'Reach for it when',
    body: 'The problem hands you ranges (meetings, bookings, time slots, segments) and asks you to combine overlapping ones, insert one into a list, or find the most that overlap at one moment. Words like "overlap", "merge", "schedule" and "at the same time" are the signal.',
  },
  limits: {
    title: 'Watch out for',
    body: 'Sorting costs time, and it must be by start for merging. Insert Interval skips the sort only because its list is already sorted and has no overlaps. Whether intervals that merely touch, like [1, 4] and [4, 5], count as overlapping depends on the problem: merging says yes, meeting rooms says no.',
  },
  extra: {
    title: 'What it costs',
    body: [
      'Sorting dominates. For 1,000 intervals the sort takes roughly 10,000 steps (about n times log n, where log n is how many times you can halve n), while the pass itself takes 1,000. Comparing every pair would take about 500,000. Insert Interval needs just the one pass because no sort is needed.',
    ],
  },
  example: {
    title: 'Merge five intervals by hand',
    intro: 'The input is `[[8,10], [1,3], [2,6], [9,11], [5,7]]`. Sorted by start it becomes `[1,3], [2,6], [5,7], [8,10], [9,11]`. The open run begins as `[1,3]`.',
    columns: ['NEXT INTERVAL', 'START VS RUN END', 'OPEN RUN AFTER'],
    rows: [
      ['`[2,6]`', '2 <= 3, overlap', '`[1,6]` grows'],
      ['`[5,7]`', '5 <= 6, overlap', '`[1,7]` grows'],
      ['`[8,10]`', '8 > 7, gap', '`[1,7]` closed, new run `[8,10]`'],
      ['`[9,11]`', '9 <= 10, overlap', '`[8,11]` grows'],
      ['Result', 'Two runs', '`[1,7]` and `[8,11]`'],
    ],
    outro: 'Five intervals became two runs after a single pass. Each interval after the first was compared once, and only with the open run.',
  },
  watch: {
    title: 'Now step through the three variants',
    notice: 'In every variant the bars sit on a timeline. The orange bar is the one being tested right now. In Merge, bars already joined turn dark and the row below lists the output runs, with the open run in blue. In Insert, N is the new interval (blue) and absorbed bars turn dim and struck through as N grows. In Meeting rooms, a vertical line sweeps across and shows the live room count.',
  },
}
