import './HashTable.css'
import {
  describeHashTable,
  stateWord,
  type HashBucket,
  type HashEntry,
  type HashIncoming,
} from './hashTableLabel'

export type { HashBucket, HashEntry, HashEntryState, HashIncoming } from './hashTableLabel'

export interface HashTableProps {
  /** Table mode: one row per bucket, entries chained left to right. */
  buckets?: HashBucket[]
  /** Counter mode (used when `buckets` is omitted): a flat key : count map, e.g. window counts. */
  counts?: HashEntry[]
  /** Key being looked up or inserted; with `bucket` the matching row is marked. */
  incoming?: HashIncoming
  /** Heading and base of the aria-label. Default "Hash map". */
  title?: string
  /** Text shown when there are no entries. Default "empty". */
  emptyText?: string
}

/**
 * Hash map picture: bucket rows with chained `key : value` entries, or a flat counter map.
 * Purely presentational; each entry state (plain, hot, new, hit, miss, evicted) is also
 * shown as a word so colour is never the only signal. The whole picture is one `role="img"`
 * summarised by an aria-label built from the props. Wide chains wrap inside the kit.
 *
 * @example
 * <HashTable
 *   title="seen"
 *   incoming={{ key: '7', bucket: 2, label: 'lookup' }}
 *   buckets={[{ entries: [] }, { entries: [{ key: '1', value: 0 }] }, { entries: [{ key: '7', value: 3, state: 'hit' }] }]}
 * />
 * // Counter mode: <HashTable title="window" counts={[{ key: 'a', value: 2, state: 'hot' }]} />
 */
export function HashTable({ buckets, counts, incoming, title = 'Hash map', emptyText = 'empty' }: HashTableProps) {
  const label = describeHashTable({ title, buckets, counts, incoming })
  return (
    <div className="hash-table" role="img" aria-label={label}>
      <div className="hash-table-head">
        <b>{title}</b>
        {incoming && (
          <span className="hash-table-in">
            {incoming.label ?? 'incoming'} <span className="hash-table-key">{incoming.key}</span>
            {incoming.bucket !== undefined && <> {'→'} bucket {buckets?.[incoming.bucket]?.index ?? incoming.bucket}</>}
          </span>
        )}
      </div>
      {buckets && buckets.length === 0 ? (
        <span className="hash-table-empty">{emptyText}</span>
      ) : buckets ? (
        <div className="hash-table-rows">
          {buckets.map((b, i) => (
            <div className={`hash-table-row${incoming?.bucket === i ? ' hash-table-row--in' : ''}`} key={i}>
              <span className="hash-table-idx">{b.index ?? i}</span>
              <div className="hash-table-chain">
                {b.entries.map((e, j) => <Entry e={e} key={`${e.key}${j}`} />)}
                {b.entries.length === 0 && <span className="hash-table-empty">{emptyText}</span>}
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="hash-table-chain hash-table-counts">
          {(counts ?? []).map((e, j) => <Entry e={e} key={`${e.key}${j}`} />)}
          {(counts ?? []).length === 0 && <span className="hash-table-empty">{emptyText}</span>}
        </div>
      )}
    </div>
  )
}

function Entry({ e }: { e: HashEntry }) {
  const w = stateWord(e.state)
  return (
    <span className={`hash-table-entry hash-table-entry--${e.state ?? 'plain'}`}>
      <span className="hash-table-k">{e.key}</span>
      {e.value !== undefined && <span className="hash-table-v">{e.value}</span>}
      {w && <span className="hash-table-st">{w}</span>}
    </span>
  )
}
