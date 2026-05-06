import { Show, createEffect, createSignal, type Component, type JSX } from 'solid-js'
import { Modal } from './Modal'
import { Button } from './Button'

export const ConfirmDialog: Component<{
  open: boolean
  title: string
  body: JSX.Element
  confirmLabel?: string
  cancelLabel?: string
  danger?: boolean
  requireMatch?: string
  onConfirm: () => void
  onCancel: () => void
}> = (props) => {
  const [val, setVal] = createSignal('')
  createEffect(() => {
    if (props.open) setVal('')
  })
  const matched = () => !props.requireMatch || val() === props.requireMatch

  return (
    <Modal open={props.open} onClose={props.onCancel} width={380}>
      <div style={{ padding: '20px' }}>
        <div style={{ 'font-size': '14px', 'font-weight': 600, 'margin-bottom': '6px' }}>
          {props.title}
        </div>
        <div style={{ color: 'var(--ink-3)', 'font-size': '12.5px', 'line-height': 1.5, 'margin-bottom': '14px' }}>
          {props.body}
        </div>
        <Show when={props.requireMatch}>
          <div style={{ 'margin-bottom': '14px' }}>
            <label
              style={{ color: 'var(--ink-3)', 'font-size': '11.5px', display: 'block', 'margin-bottom': '4px' }}
            >
              Type{' '}
              <span class="mono" style={{ color: 'var(--ink)' }}>
                {props.requireMatch}
              </span>{' '}
              to confirm
            </label>
            <input
              value={val()}
              onInput={(e) => setVal(e.currentTarget.value)}
              autofocus
              class="trk-input mono"
              style={{ background: 'var(--surface-2)' }}
            />
          </div>
        </Show>
        <div class="flex justify-end gap-2">
          <Button variant="secondary" onClick={props.onCancel}>
            {props.cancelLabel ?? 'Cancel'}
          </Button>
          <Button
            variant="primary"
            danger={props.danger}
            disabled={!matched()}
            onClick={props.onConfirm}
          >
            {props.confirmLabel ?? 'Confirm'}
          </Button>
        </div>
      </div>
    </Modal>
  )
}
