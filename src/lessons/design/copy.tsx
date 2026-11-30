export const why = (
  <p>Each structure alone is fast at one thing and slow at another: a hash map finds a key but has no order, and a list or array has order but needs a search. Pairing them gives every operation a direct handle into the other structure. The LRU list is doubly linked because the node you hold must reach its previous neighbour; a singly linked list would need a walk from <code>head</code>. Both structures always describe the same items, so each operation updates both in lockstep.</p>
)

export const pitfalls = [
  <>Update both structures on every change. Evicting from the list but leaving the key in the map (or the reverse) leaves a dangling entry that later returns stale data.</>,
  <>In an LRU, <code>put</code> on an existing key counts as a use, and a <code>get</code> miss does not. Skipping the refresh on update evicts the wrong key.</>,
  <>Swap-remove must write the moved element&rsquo;s new index into the map <em>before</em> deleting the removed value. When the removed value is the last element, the order of those writes is what keeps it from being re-added.</>,
  <>A min stack that stores only a single running minimum breaks on pop. Store the minimum with each slot, or push the old minimum onto a second stack whenever the new value is {"<="} the current minimum (use {"<="}, not {"<"}, so duplicate minimums survive a pop).</>,
]
