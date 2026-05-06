import { Show, type Component } from 'solid-js'
import { TriangleAlert, X } from 'lucide-solid'

export const ErrorBanner: Component<{
  message: string
  onDismiss?: () => void
}> = (props) => {
  return (
    <div
      class="inline-flex items-center gap-2"
      style={{
        padding: '8px 12px',
        'border-radius': '5px',
        background: 'oklch(96% 0.025 25)',
        color: 'oklch(40% 0.15 25)',
        border: '1px solid oklch(85% 0.08 25)',
        'font-size': '12.5px',
        width: '100%',
      }}
    >
      <TriangleAlert size={13} />
      <span style={{ flex: 1 }}>{props.message}</span>
      <Show when={props.onDismiss}>
        <button type="button" onClick={props.onDismiss}>
          <X size={11} />
        </button>
      </Show>
    </div>
  )
}
