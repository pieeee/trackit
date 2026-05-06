import { Show, type Component, type JSX } from 'solid-js'
import { Portal } from 'solid-js/web'

export const Modal: Component<{
  open: boolean
  onClose: () => void
  width?: number
  align?: 'center' | 'top'
  children: JSX.Element
}> = (props) => {
  return (
    <Show when={props.open}>
      <Portal>
        <div
          class="modal-backdrop"
          onClick={props.onClose}
          style={
            props.align === 'top'
              ? { 'align-items': 'flex-start', 'padding-top': '12vh' }
              : undefined
          }
        >
          <div
            onClick={(e) => e.stopPropagation()}
            style={{
              background: 'var(--surface)',
              border: '1px solid var(--hairline-strong)',
              'border-radius': '10px',
              width: `${props.width ?? 440}px`,
              'max-width': '92vw',
              'max-height': '88vh',
              overflow: 'auto',
              'box-shadow': 'var(--shadow-pop)',
              animation: 'scaleIn 140ms var(--ease)',
            }}
          >
            {props.children}
          </div>
        </div>
      </Portal>
    </Show>
  )
}
