import { Show, type Component } from 'solid-js'
import { X } from 'lucide-solid'

export const TagChip: Component<{
  label: string
  removable?: boolean
  onRemove?: () => void
  size?: 'sm' | 'md'
}> = (props) => {
  const sz = () => props.size ?? 'md'
  return (
    <span
      class="inline-flex items-center gap-1"
      style={{
        padding: sz() === 'sm' ? '1px 6px' : '2px 8px',
        background: 'var(--surface-2)',
        border: '1px solid var(--hairline)',
        'border-radius': '4px',
        'font-size': sz() === 'sm' ? '10.5px' : '11.5px',
        color: 'var(--ink-2)',
        'font-family': 'var(--font-mono)',
        'letter-spacing': '0.01em',
      }}
    >
      <span style={{ color: 'var(--ink-4)' }}>#</span>
      {props.label}
      <Show when={props.removable}>
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation()
            props.onRemove?.()
          }}
          aria-label={`Remove ${props.label}`}
          class="inline-flex"
          style={{ 'margin-left': '2px', color: 'var(--ink-3)', padding: '1px' }}
        >
          <X size={10} />
        </button>
      </Show>
    </span>
  )
}
