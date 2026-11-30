import type { LessonExplainer } from '../types'

export const explainer: LessonExplainer = {
  idea: {
    title: 'Remember what you have seen, and ask instead of searching',
    intro: "Many problems ask \"have I met this before?\" Answering by re-reading the whole list for every item is slow: 1,000 items could mean about a million checks. A **hash map** stores pairs of a **key** (what you look things up by) and a **value** (what you saved under it); Python calls it a dictionary. A **hash function** turns the key into a bucket number, and the lookup looks only in that bucket, so it takes about one step on average. If many keys pile into one bucket it slows toward O(n), so real tables stay mostly empty and grow when they fill up. The real skill is choosing the key.",
  },
  analogy: {
    title: 'Think of a coat check',
    body: [
      'At a coat check you hand over a coat and get a numbered ticket. Later you show the ticket and the attendant walks straight to that hook. They never search the whole room.',
      'A hash map works the same way. The key is your ticket, the hash function is the rule that turns a ticket into a hook number, the bucket is the hook, and the stored value is the coat. Two tickets can point to the same hook. That is a **collision**, and the attendant simply checks the full ticket on that one hook.',
      'Asking about a ticket nobody turned in is also fast: the attendant looks at that one hook, finds nothing and says no. A crowded room is slower, so real tables are built larger than needed.',
    ],
  },
  how: {
    title: 'How it works (Two Sum)',
    steps: [
      'Start with an empty map called `seen`. It will remember each number and the index where it appeared.',
      'Take the next number `x`. Work out the partner it needs: `need = target - x`.',
      'Ask the map whether `need` is already in `seen`. This is one lookup, not a scan.',
      'If yes, the pair is `seen[need]` and the current index `i`. You are done.',
      'If no, store `seen[x] = i` and move on to the next number.',
    ],
  },
  when: {
    title: 'Reach for it when',
    body: 'The statement says "find a pair", "count how many", "group the ones that match" or "does a duplicate exist". Any time you catch yourself scanning the list again for each item, ask whether a map, or a **set** (a map that keeps only keys), could hold the answer ahead of time.',
  },
  limits: {
    title: 'Watch out for',
    body: 'The map costs memory: it can grow to hold every item. The key must be exactly what makes two items "the same" (for anagrams, the sorted letters, not the length) and must be immutable: a string or tuple, not a list. Also look up before you insert, or a number can pair with itself.',
  },
  extra: {
    title: 'The same trick with different keys',
    body: [
      'The lesson has three tabs, and only the key changes. In Two Sum you store each value and ask about the value you need (target minus the current one). In Group Anagrams the key is the word with its letters sorted, so "eat" and "tea" both become "aet" (a tuple of letter counts works too). In Longest Consecutive Sequence you put every number in a set, then ask whether the number just below it exists. If not, that number starts a run.',
      'Counting is the same trick with a number as the value: `counts[x] = counts.get(x, 0) + 1`. A **set** is a map that keeps only the keys, which is all you need to drop duplicates or ask "is it here?".',
    ],
  },
  example: {
    title: 'Two Sum by hand',
    intro: 'The list is `[8, 3, 14, -6, 7, 5]` and the target is 12. We want two numbers, at different positions, that add up to 12. Checking every pair could take up to 15 comparisons. Here is the map approach. An index is a position, counting from 0.',
    columns: ['TAKE x', 'NEED', 'NEED IN seen?', 'seen AFTER THIS STEP'],
    rows: [
      ['8 at index 0', '12 - 8 = 4', 'No', '`{8: 0}`'],
      ['3 at index 1', '12 - 3 = 9', 'No', '`{8: 0, 3: 1}`'],
      ['14 at index 2', '12 - 14 = -2', 'No', '`{8: 0, 3: 1, 14: 2}`'],
      ['-6 at index 3', '12 - (-6) = 18', 'No', '`{8: 0, 3: 1, 14: 2, -6: 3}`'],
      ['7 at index 4', '12 - 7 = 5', 'No', '`{8: 0, 3: 1, 14: 2, -6: 3, 7: 4}`'],
      ['5 at index 5', '12 - 5 = 7', '**Yes, 7 is at index 4**', 'Return `[4, 5]`'],
    ],
    outro: 'One pass and six lookups found the pair 7 + 5. Because we look before we store, each number only ever pairs with an earlier one.',
  },
  watch: {
    title: 'Now watch the table fill up',
    notice: 'The array is on top and the hash table below it. The orange cell is the number being handled; light blue cells were handled earlier (in Two Sum, they are stored in the map). This toy table has 5 buckets, never grows, and uses key mod 5 (the remainder after dividing by 5) as the bucket, so collisions show up fast: 8 and 3 both land in bucket 3. Labels \"look up\" and \"insert\" mark the bucket used. The anagram tab has one row per sorted key, with no hashing.',
  },
}
