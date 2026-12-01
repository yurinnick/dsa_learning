import type { LessonExplainer } from '../types'

export const explainer: LessonExplainer = {
  idea: {
    title: 'Store words so that shared beginnings are stored once',
    intro: "Imagine a dictionary of thousands of words and the question \"does any word start with `ca`?\" Checking every word one by one gets slower as the dictionary grows. A **trie** (said \"try\") avoids that. It is a tree of letters in which each step down adds one letter, so every path from the top spells a **prefix**, meaning the beginning of a word. Words that start the same way share the same path, and a lookup only follows the letters you typed.",
  },
  analogy: {
    title: 'Think of a phone menu',
    body: [
      "Picture an automatic phone menu: press 2 for sales, then 1 for orders, then 3 for returns. Every press moves you one level down, and everyone who pressed 2 first travels the same first stretch. Nobody keeps a separate copy of that stretch for each destination.",
      'A trie is that menu. The start of the menu is the **root**, each button is a letter, and each menu you land on is a **node**, which stands for the letters pressed so far. A node where a complete word ends is like a menu that also has a person on the line. It is marked with a **word-end flag**, drawn as a double ring.',
    ],
  },
  how: {
    title: 'How it works',
    steps: [
      'To `insert` a word, start `n` at the root. For each letter `c` in the word, check whether the current node already has an **edge**, the link down to a child node, labelled `c`.',
      'If the edge is missing, create a new node for it. If it exists, reuse it, because an earlier word already built that stretch.',
      'Move `n` down along the edge for `c`. After the last letter, set `n.end` to True so the node counts as a stored word.',
      'To look something up, `walk` does the same trip without building anything. It follows the letters from the root and gives up as soon as an edge is missing.',
      '`search` is True only if the walk arrives and `n.end` is True. `startsWith` is True if the walk arrives at all.',
    ],
  },
  when: {
    title: 'Reach for it when',
    body: 'The problem stores many words and keeps asking about prefixes: autocomplete, "does any word start with this?", spell-check hints, or matching a pattern in which `.` stands for any one letter against a dictionary. Phrases like "implement a prefix tree" give it away.',
  },
  limits: {
    title: 'Watch out for',
    body: 'Each node holds its own table of children, so a trie can take a lot of memory when the words share little. (With an array of 26 slots per node, each node is bigger still.) A node you reach is not necessarily a word: only the end flag says so. A `.` that matches any letter may have to try every child, so those searches can branch widely.',
  },
  extra: {
    title: 'What a lookup costs',
    body: [
      'A lookup takes one step per letter. Finding `car` takes 3 steps whether the trie holds 10 words or 10 million, because it never compares against other words. In Big-O terms that is O(L), where L is the length of the word: the work depends on how long the word is, not on how many words are stored. This assumes a child is found in O(1), as with a dict or an array.',
      'A hash set also finds an exact word in about O(L) time. What it cannot do cheaply is answer `startsWith`, because it would have to look at every stored word. A trie answers that in O(L) too, and can list words in alphabetical order.',
      'Space: at most one node per stored letter plus the root, so O(total letters), where total letters is the sum of the word lengths. Sharing prefixes only shrinks that. The code here uses module functions, not the `class Trie` of LC 208.',
    ],
  },
  example: {
    title: 'Build a trie from car, card and cat',
    intro: 'Insert `car`, `card` and `cat` in that order, then ask two questions about `ca`. The node count includes the root, which exists before any word is added.',
    columns: ['OPERATION', 'NEW NODES', 'NODES IN TRIE', 'ANSWER'],
    rows: [
      ['`insert("car")`', '3 (c, a, r)', '4', 'stored, flag on r'],
      ['`insert("card")`', '1 (d)', '5', 'stored, flag on d'],
      ['`insert("cat")`', '1 (t)', '6', 'stored, flag on t'],
      ['`search("ca")`', '0', '6', 'False: reached, but no flag'],
      ['`startsWith("ca")`', '0', '6', '**True: reached the node**'],
    ],
    outro: 'The three words total 10 letters, but the trie needs only 5 nodes besides the root, because `car`, `card` and `cat` share `c` and `a`. Both questions reach the same node. Only `startsWith` accepts it, since only that question ignores the flag.',
  },
  watch: {
    title: 'Now watch the walk',
    notice: 'The row of letters above the tree is the word being handled, and the cell marked `next` is the letter being followed. Nodes on the path from the root are shaded, the current node is highlighted, and a double ring marks a stored word. In the wildcard technique, dimmed nodes are dead ends, branches that failed, and the nodes of the final match are highlighted as the answer.',
  },
}
