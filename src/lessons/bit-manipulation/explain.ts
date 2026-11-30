import type { LessonExplainer } from '../types'

export const explainer: LessonExplainer = {
  idea: {
    title: 'Numbers are rows of switches you can flip together',
    intro: "Inside the computer every whole number is stored as a row of **bits**: tiny switches that are each either 0 or 1. For example 5 is `101`, which means switch on, switch off, switch on. **Bitwise operators** act on every switch of a number at once (for numbers that fit a machine word). The key insight is that a few of them undo themselves or touch only one switch, so problems that look like they need extra memory or a long loop can be solved with one number and one pass.",
  },
  analogy: {
    title: 'Think of a row of light switches',
    body: [
      'Picture a row of light switches on a wall. A number is the pattern of which ones are up. Now you have a rule: "flip every switch that is up on my pattern card". The card plays the role of one number, the wall plays the role of the answer so far (`res`), and each switch is one bit. For subsets, the wall is the set of items: a switch that is up means the item goes into the bag.',
      "Apply the same card twice and every flipped switch is flipped back, so the wall looks as if you never touched it. That is **XOR**. Pairs of identical cards cancel out in any order, and only a card that has no twin leaves its mark. The other trick is counting the switches that are up: each time, you find the lowest one that is up and push it down. The number of pushes is the answer.",
    ],
  },
  how: {
    title: 'How it works',
    steps: [
      '**XOR** (written `^`) compares two numbers switch by switch. Where the switches differ the result is 1, where they match it is 0. So `x ^ x` is 0 and `0 ^ x` is `x`.',
      'To find the value that appears once, start `res` at 0 and XOR every number into it. Pairs cancel, so what remains is the lonely value.',
      'To count the 1 bits of `x`, use `x & (x - 1)`. The **AND** operator `&` keeps a switch up only where both numbers have it up. Subtracting 1 turns the lowest 1 into 0 and the zeros below it into 1s, so AND with `x` clears exactly that one bit.',
      'Repeat `x &= x - 1` until `x` is 0 and add 1 to `c` each time. The loop runs once per 1 bit, not once per position.',
      'To list every subset (every way to pick some of the items, or none) of `n` items, count a number called `mask` from 0 up to `2^n - 1`. Bit `i` of `mask` says whether item `i` is in (1) or out (0). Bits are numbered from the right: bit 0 is the least significant, the rightmost switch.',
    ],
  },
  when: {
    title: 'Reach for it when',
    body: 'The statement says every value appears twice except one, asks for "without extra space", asks to count or test bits (is it a power of two?), or has at most about 20 items and needs every subset or every combination of choices.',
  },
  limits: {
    title: 'It only works if',
    body: 'XOR cancellation needs every other value to appear an even number of times; with triples the same loop gives nonsense. Subset masks double with each extra item: 20 items already means over a million masks. Python ints never overflow, and a negative one acts as if it had endless leading 1 bits, so `x &= x - 1` never ends on it: mask with `x & 0xFFFFFFFF` first. Java, C and JavaScript wrap at 32 bits instead.',
  },
  extra: {
    title: 'What the cost looks like',
    body: [
      'Single number is one pass: 5 numbers means 5 XORs, and the array never needs a set or a counter. Counting bits runs once per 1 bit: 255 is `11111111` so it takes 8 rounds, while 64 is `1000000` and takes just 1. Subsets visit `2^n` masks: 4 items give 16 subsets.',
      'Building every subset tests n bits per mask, so subsets cost O(n * 2^n) in total. Python also has `int.bit_count()`, which counts the 1 bits in one call; the loop above shows how that count works.',
    ],
  },
  example: {
    title: 'Find the lonely number in 4 1 2 1 2',
    intro: 'The array is `[4, 1, 2, 1, 2]`. We keep `res`, written here as three bits, and XOR in one number per row. Watch the pair of 1s and the pair of 2s switch bits on and off again.',
    columns: ['READ', 'RES BEFORE', 'RES AFTER'],
    rows: [
      ['`4` = `100`', '`000`', '`100`'],
      ['`1` = `001`', '`100`', '`101`'],
      ['`2` = `010`', '`101`', '`111`'],
      ['`1` = `001`', '`111`', '`110`'],
      ['`2` = `010`', '`110`', '`100`'],
      ['**Answer**', '`100`', '**4 appears once**'],
    ],
    outro: 'The second 1 flipped the same switch back, and so did the second 2. Only the 4 was left standing, and no counting or extra memory was needed.',
  },
  watch: {
    title: 'Now step through the bits',
    notice: 'Each number is drawn as a row of bit cells. In Single Number, the orange cell in the array is the number being read, the orange bits are the ones that "Flipped", and the "Both 1 (cancels)" colour marks switches that turn back off. In Count 1 bits, find the "Lowest 1 bit" and see it become "Cleared" (grey). In Subsets, the cells where the bit is 1 show which items go into `out`.',
  },
}
