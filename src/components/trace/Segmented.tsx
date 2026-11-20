export interface SegItem<K extends string | number> { key: K; label: string }

interface Props<K extends string | number> {
  label: string
  items: SegItem<K>[]
  value: K | null
  onPick: (k: K) => void
  /** 'joined' renders a connected control; 'loose' renders separate pills. */
  variant?: 'joined' | 'loose'
  className?: string
}

export function Segmented<K extends string | number>({ label, items, value, onPick, variant = 'joined', className = '' }: Props<K>) {
  return (
    <div className={variant === 'joined' ? 'segs' : 'toolbar-left'} role="group" aria-label={label}>
      {items.map((it) => (
        <button key={String(it.key)} type="button" className={`seg ${className}`} aria-pressed={value === it.key} onClick={() => onPick(it.key)}>
          {it.label}
        </button>
      ))}
    </div>
  )
}
