/** Pure helpers for the Bits kit. Bit 0 is the least significant bit. */

export type BitWidth = 8 | 16 | 32
export type BitState = 'plain' | 'set' | 'cleared' | 'toggled' | 'mask' | 'carry' | 'answer'

/** Bits of `value` as 0/1 numbers, most significant first, `width` long (two's complement for negatives). */
export function toBits(value: number, width: BitWidth): number[] {
  const out: number[] = []
  for (let i = width - 1; i >= 0; i--) out.push(i >= 32 ? 0 : (value >>> i) & 1)
  return out
}

/** Bit index shown at display position `pos` (0 = leftmost). */
export function bitIndexAt(pos: number, width: BitWidth): number {
  return width - 1 - pos
}

/** True when a gap belongs before display position `pos` (groups of 4, none at the edges). */
export function groupStart(pos: number): boolean {
  return pos > 0 && pos % 4 === 0
}

/** Unsigned decimal of the low `width` bits. */
export function unsignedValue(value: number, width: BitWidth): number {
  return width === 32 ? value >>> 0 : value & (2 ** width - 1)
}

/** Items whose bit is set in `mask` (bit i selects items[i]). */
export function chosenItems<T>(mask: number, items: readonly T[]): T[] {
  return items.filter((_, i) => i < 32 && ((mask >>> i) & 1) === 1)
}

/** Indices of set bits, ascending. */
export function setBitIndices(value: number, width: BitWidth): number[] {
  return toBits(value, width).flatMap((b, pos) => (b ? [bitIndexAt(pos, width)] : [])).reverse()
}

/** Short spoken summary of one word, e.g. "a 00001010 = 10, flagged: bit 1 toggled". */
export function describeWord(name: string, value: number, width: BitWidth, states: Partial<Record<number, BitState>> = {}): string {
  const bits = toBits(value, width).join('')
  const flagged = Object.entries(states)
    .filter(([, s]) => s && s !== 'plain')
    .map(([i, s]) => [Number(i), s as BitState] as const)
    .sort((a, b) => b[0] - a[0])
    .map(([i, s]) => `bit ${i} ${s}`)
  return `${name} ${bits} = ${unsignedValue(value, width)}${flagged.length ? `, ${flagged.join(', ')}` : ''}`
}
