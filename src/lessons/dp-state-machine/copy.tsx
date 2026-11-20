export const why = (
  <p>A state is a promise about the future, not a record of the past: "I hold a share" fixes which moves are legal tomorrow, whatever the path that got there. Each state stores only the best profit among all histories that end in it, and because every transition adds a price, taking the max never discards a history that could win later.</p>
)

export const pitfalls = [
  <>With a cooldown, compute all new values from yesterday's row, then assign. Reading today's <code>sold</code> inside <code>rest</code> or <code>hold</code> lets you buy the day you sold.</>,
  <>Start <code>hold</code> at <code>-inf</code>, not 0. A zero would pretend you own a share for free and report profit from a trade that never happened.</>,
  <>Return the states where nothing is held (<code>max(sold, rest)</code>). Ending in <code>hold</code> means a share was bought and never sold.</>,
  <>The two-transaction version updates in place and in order (buy1, sell1, buy2, sell2). Reversing that order would use yesterday's values and lose the same-day buy-and-sell case.</>,
]
