import type { LessonExplainer } from '../types'

export const explainer: LessonExplainer = {
  idea: {
    title: 'Sort first, then sweep once',
    intro: 'An **interval** is a stretch on a line with a start and an end, like a meeting from 1 to 3. Problems ask "which overlap?" or "how many are happening at once?". Merging sorts the intervals by start, so anything that overlaps the run you have built comes right next and one pass is enough. Counting uses a **sweep line**: turn every start and end into an event, sort the events by time, and move an imaginary vertical line across them, keeping a running count of live intervals.',
  },
  analogy: {
    title: 'Think of trips on a wall calendar',
    body: [
      'Picture a wall calendar and a pile of coloured strips, each strip covering the days of one trip. You want to list the separate stretches of days when you are away. You put the strips in order of departure day and lay them down one by one.',
      'The strip you are currently extending is the **open run** (the stretch you are building). The next strip either starts before the open run ends, so you stick it on and the run grows, or starts after, so you begin a new run. For the room-booking version, picture a doorman with a clicker, press +1 when a meeting starts and -1 when it ends. Two meetings running at the same moment cannot share a room, so the highest number the clicker ever shows is the number of rooms you need.',
    ],
  },
  how: {
    title: 'How it works',
    steps: [
      'To merge: sort the intervals by their start. Put the first one in the output list `out`. It is the open run, and its end is `out[-1][1]`.',
      'Take the next interval, with start `s` and end `e`. If `s` is at most the open run\'s end `out[-1][1]`, they overlap or touch, so set the run\'s end to `max(end, e)`. The `max` matters because the new interval may sit entirely inside the run.',
      'If `s` is greater than the run\'s end, there is a gap. Nothing later starts earlier than `s`, so the old run is finished. Add `[s, e]` to the output as a new open run.',
      'To insert N into a sorted, disjoint list, make one pass in three phases: copy every interval that ends before N starts (`end < N.start`), fold in every interval that starts at or before N\'s end (`start <= N.end`) by taking the smaller start and larger end, then append N and copy the rest. No sort is needed.',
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
    body: 'Merging sorts by start; keeping the most non-overlapping intervals sorts by end instead (see Greedy). Insert Interval skips the sort because its list is already sorted and disjoint. Whether touching intervals like [1, 4] and [4, 5] overlap depends on the problem: merging says yes, meeting rooms says no.',
  },
  extra: {
    title: 'What it costs',
    body: [
      'Sorting dominates. For 1,000 intervals the sort takes roughly 10,000 steps (about n times log n, where log n is how many times you can halve n), while the pass itself takes 1,000. Comparing every pair would take about 500,000. Insert Interval needs just the one pass because no sort is needed.',
      'Merge sorts the intervals and Meeting rooms sorts its 2n events, so both are O(n log n) time; Insert Interval is O(n). Extra space is O(n) for the output or the 2n events.',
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
    outro: 'Five intervals became two runs after a single pass. Each interval after the first was compared once, and only with the open run. If one had started at exactly 7, it would also have joined the run, because touching counts (`<=`).',
  },
  watch: {
    title: 'Now step through the three variants',
    notice: 'In every variant the bars sit on a timeline. The orange bar is the one being tested right now. In Merge, bars already joined turn dark and the row below lists the output runs, with the open run in blue. In Insert, N is the new interval (blue) and absorbed bars turn dim and struck through as N grows. In Meeting rooms, a vertical line sweeps across and shows the live room count.',
  },
}
