import { Inbox } from 'lucide-solid'
import { Show, type Component, type JSX } from 'solid-js'
import { Button } from './Button'

export const EmptyState: Component<{
  glyph?: JSX.Element
  title: string
  body?: string
  actionLabel?: string
  onAction?: () => void
}> = (props) => {
  return (
    <div class="flex flex-col items-center text-center" style={{ padding: '48px 24px', gap: '10px' }}>
      <div
        class="flex items-center justify-center"
        style={{
          width: '44px',
          height: '44px',
          'border-radius': '8px',
          background: 'var(--surface-2)',
          border: '1px solid var(--hairline)',
          color: 'var(--ink-3)',
        }}
      >
        {props.glyph ?? <Inbox size={20} stroke-width={1.4} />}
      </div>
      <div style={{ 'font-size': '14px', 'font-weight': 600 }}>{props.title}</div>
      <Show when={props.body}>
        <div style={{ color: 'var(--ink-3)', 'font-size': '12.5px', 'max-width': '320px', 'line-height': 1.5 }}>
          {props.body}
        </div>
      </Show>
      <Show when={props.actionLabel}>
        <Button
          variant="primary"
          onClick={props.onAction}
          style={{ 'margin-top': '4px' }}
        >
          {props.actionLabel}
        </Button>
      </Show>
    </div>
  )
}
