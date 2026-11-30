export const why = (
  <p>A state is a promise about the future, not a record of the past: "I hold a share" fixes which moves are legal tomorrow, whatever the path that got there. Each state stores only the best profit among all histories that end in it, and because every transition adds a price, taking the max never discards a history that could win later.</p>
)

export const pitfalls = [
  <>With a cooldown, compute all new values from yesterday's row, then assign. Assigned one at a time, <code>sold = hold + p</code> reads today's new <code>hold</code> (a free same-day buy and sell) and <code>rest</code> reads today's new <code>sold</code>, so the cooldown vanishes: <code>[1, 2, 3, 0, 2]</code> gives 4 instead of 3.</>,
  <>Start <code>hold</code> (and <code>buy1</code>, <code>buy2</code>) at <code>-inf</code>, not 0. A zero would pretend you own a share for free and report profit from a trade that never happened.</>,
  <>Return the states where nothing is held (<code>max(sold, rest)</code>). Ending in <code>hold</code> means a share was bought and never sold.</>,
  <>In the two-transaction version, <code>buy1</code>, <code>sell1</code>, <code>buy2</code>, <code>sell2</code> may be updated in place, in that order, because a same-day buy and sell earns 0. Reading yesterday's values in the reverse order gives the same answer. For the cooldown version the same-day read is not safe (pitfall 1).</>,
]
