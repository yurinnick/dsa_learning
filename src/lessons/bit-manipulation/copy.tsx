export const why = (
  <p>Every integer is a row of independent yes/no switches, and the bitwise operators act on all of them at once. XOR flips a switch exactly where the other operand has a 1, so applying the same value twice undoes itself. Subtracting 1 only disturbs the lowest 1 and the zeros below it, which is why AND with the original removes exactly that bit and nothing else.</p>
)

export const pitfalls = [
  <>Precedence bites: in JavaScript and C, <code>==</code> binds tighter than <code>&amp;</code>, so <code>x &amp; 1 == 0</code> parses as <code>x &amp; (1 == 0)</code>. Python orders them the other way, but still write <code>(x &amp; 1) == 0</code> for clarity.</>,
  <>The power-of-two test needs <code>n &gt; 0</code> as well as <code>n &amp; (n - 1) == 0</code>, because 0 also passes the AND check.</>,
  <>XOR cancellation only works when every other value appears an even number of times. With triples (LC 137) the same loop gives garbage.</>,
  <>In Python, <code>~x</code> is <code>-x - 1</code> and <code>x &gt;&gt; 1</code> rounds down, so <code>-5 &gt;&gt; 1</code> is -3. Negative ints need <code>&amp; 0xFFFFFFFF</code> to behave like 32 bits, as in LC 371 or LC 190.</>,
  <>JavaScript bit operators work on 32-bit signed integers, so <code>1 &lt;&lt; 31</code> is negative. Use <code>&gt;&gt;&gt; 0</code> to read it unsigned.</>,
]
