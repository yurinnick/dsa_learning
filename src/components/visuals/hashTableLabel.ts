export type HashEntryState = 'plain' | 'hot' | 'new' | 'hit' | 'miss' | 'evicted'

export interface HashEntry {
  key: string
  /** Value or count. Omit for a key-only set. */
  value?: string | number
  state?: HashEntryState
}

export interface HashBucket {
  /** Index column text. Defaults to the bucket position. */
  index?: string
  entries: HashEntry[]
}

export interface HashIncoming {
  key: string
  /** Text next to the key, for example "lookup" or "insert". Default "incoming". */
  label?: string
  /** Bucket position the key hashes to; highlights that row. */
  bucket?: number
}

const STATE_WORD: Record<HashEntryState, string> = {
  plain: '',
  hot: 'current',
  new: 'new',
  hit: 'hit',
  miss: 'miss',
  evicted: 'evicted',
}

/** Visible and spoken word for a state ('' for plain). */
export function stateWord(s: HashEntryState = 'plain'): string {
  return STATE_WORD[s]
}

export function entryText(e: HashEntry): string {
  const base = e.value === undefined ? e.key : `${e.key}: ${e.value}`
  const w = stateWord(e.state)
  return w ? `${base} (${w})` : base
}

/** One-sentence summary of the table for an aria-label. */
export function describeHashTable(opts: {
  title: string
  buckets?: HashBucket[]
  counts?: HashEntry[]
  incoming?: HashIncoming
}): string {
  const { title, buckets, counts, incoming } = opts
  const parts: string[] = []
  if (incoming) parts.push(`${incoming.label ?? 'incoming'} key ${incoming.key}${incoming.bucket === undefined ? '' : ` to bucket ${incoming.bucket}`}`)
  if (buckets) {
    const used = buckets.map((b, i) => ({ b, i })).filter((x) => x.b.entries.length > 0)
    if (used.length === 0) parts.push('all buckets empty')
    for (const { b, i } of used) parts.push(`bucket ${b.index ?? i}: ${b.entries.map(entryText).join(', ')}`)
  } else {
    parts.push(counts && counts.length ? counts.map(entryText).join(', ') : 'empty')
  }
  return `${title}. ${parts.join('; ')}.`
}
