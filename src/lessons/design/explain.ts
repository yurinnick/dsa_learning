import type { LessonExplainer } from '../types'

export const explainer: LessonExplainer = {
  idea: {
    title: 'Pair two simple structures so every operation is fast',
    intro: "Some problems ask you to build a small tool, such as a **cache** (a small store that keeps only the most recently used items) that throws out the item you used longest ago. That policy is called **LRU**, for least recently used. One plain structure is never enough. A **hash map** (a lookup table that finds a key almost instantly) has no order. A **linked list** (a chain of nodes, each pointing to its neighbours) keeps an order, but finding an item means walking the chain. Keep both, always describing the same items, and each one covers the other's weakness.",
  },
  analogy: {
    title: 'Think of a coat check with a rack',
    body: [
      "A coat check has a ticket book and a rack. The ticket book says \"ticket 7 is on hook 12\", so you find any coat at once. The rack holds coats in order: the coat used most recently hangs at the front, the one untouched longest hangs at the back. Whenever someone looks at a coat (a `get` or an update), you move it to the front of the rack; the coat stays on the rack.",
      "The ticket book is the hash map, the rack is the linked list, and a coat is a node. The rack's number of hooks is the capacity, and what is stored in the coat is the value. A full rack makes you remove the coat at the back (evict it) and tear its ticket out of the book, or the book points at a gone coat. Two empty end hooks, the sentinels, mark the front and back.",
    ],
  },
  how: {
    title: 'How it works (LRU cache)',
    steps: [
      'Make the map: each key points straight at its node. Make a **doubly linked** list (each node has `prev` and `next`) with two **sentinels**, dummy nodes `head` and `tail` that are never evicted, so the list has no empty edge. The node next to `head` is the newest use, the one next to `tail` the oldest.',
      'To `get` a key, look it up in the map. If it is missing, answer -1 and change nothing. If it is there, you hold its node immediately.',
      'Unlink that node from where it sits, which takes one step because it knows both neighbours. A singly linked list would need a walk from `head` to find the previous node, and an array would shift O(n) items. Then link it at the front: it is now the newest.',
      'To `put` a new key when the cache is full, take the oldest node, the one just before `tail` (`tail.prev`), unlink it, and delete its key from the map.',
      'Then create the new node, add it to the map, and link it at the front. `put` on an existing key updates the value and also counts as a use.',
    ],
  },
  when: {
    title: 'Reach for it when',
    body: 'The problem says "design a class" and demands every operation in constant time (O(1)), meaning the cost does not grow with the amount of data. Look for two needs at once: find by key instantly plus remove the oldest or random item, or ask for the minimum while pushing and popping.',
  },
  limits: {
    title: 'Where it goes wrong',
    body: 'The two structures must never disagree. Remove an item from one but not the other and a later call returns stale data or the wrong item. Every operation must be a direct jump, never a search. O(1) holds on average for map calls, amortised for array `append`, and in the worst case for pointer moves and min-stack steps.',
  },
  extra: {
    title: 'The other two techniques use the same trick',
    body: [
      'The **min stack** stores each value together with the smallest value at or below it. The minimum is then just read from the top slot, and popping needs no search.',
      'The **random set** keeps values in a packed array plus a map from value to index. Removing copies the last element into the hole, so the array stays packed and a random pick is just a random index.',
    ],
  },
  example: {
    title: 'An LRU cache with room for 2',
    intro: "Capacity is 2. We run `put(1,1)`, `put(2,2)`, `get(1)`, `put(3,3)`, `get(2)`, `get(3)`. The list is written newest first.",
    columns: ['CALL', 'RESULT', 'LIST (NEWEST FIRST)', 'KEYS IN MAP'],
    rows: [
      ['`put(1,1)`', 'stored', '1', '1'],
      ['`put(2,2)`', 'stored', '2, 1', '1, 2'],
      ['`get(1)`', '1, and key 1 moves to the front', '1, 2', '1, 2'],
      ['`put(3,3)`', 'full: key 2 evicted, 3 stored', '3, 1', '1, 3'],
      ['`get(2)`', '-1 (a miss changes nothing)', '3, 1', '1, 3'],
      ['`get(3)`', '**3**', '3, 1', '1, 3'],
    ],
    outro: 'Key 2 was evicted because `get(1)` had just made key 1 newer. Every step was a map lookup or a few pointer changes, never a search.',
  },
  watch: {
    title: 'Now step through the three designs',
    notice: 'LRU technique: the chain (key:value nodes between the dashed `head` and `tail` sentinels) sits above the map; a dashed node under "node in hand" is out of the list for a moment. Min stack: pairs, top highlighted. Random set: the array and the value-to-index map; its random picks use a fixed seeded sequence, so a replay repeats. Tiles count hits, misses, evictions, size.',
  },
}
