import { Match, Switch, type Component } from 'solid-js'
import { STATUSES, type Status } from '~/types/api'
import { StatusGlyph } from './StatusGlyph'

type Variant = 'pill' | 'glyph' | 'dot'

export const StatusBadge: Component<{
  status: Status
  variant?: Variant
  onClick?: (e: MouseEvent) => void
}> = (props) => {
  const meta = () => STATUSES.find((s) => s.id === props.status)
  const variant = () => props.variant ?? 'pill'
  const interactive = () => !!props.onClick

  return (
    <Switch>
      <Match when={meta() && variant() === 'dot'}>
        {(_) => {
          const m = meta()!
          return (
            <button
              type="button"
              onClick={props.onClick}
              class="inline-flex items-center gap-1.5"
              style={{
                'font-size': '12px',
                color: 'var(--ink-2)',
                padding: interactive() ? '2px 6px' : 0,
                'border-radius': '4px',
                cursor: interactive() ? 'pointer' : 'default',
              }}
            >
              <span
                style={{
                  width: '8px',
                  height: '8px',
                  'border-radius': '50%',
                  background: m.varColor,
                  'flex-shrink': 0,
                }}
              />
              {m.label}
            </button>
          )
        }}
      </Match>
      <Match when={meta() && variant() === 'glyph'}>
        {(_) => {
          const m = meta()!
          return (
            <button
              type="button"
              onClick={props.onClick}
              class="inline-flex items-center gap-1.5"
              style={{
                'font-size': '12px',
                color: 'var(--ink-2)',
                cursor: interactive() ? 'pointer' : 'default',
              }}
            >
              <StatusGlyph status={props.status} />
              {m.label}
            </button>
          )
        }}
      </Match>
      <Match when={meta()}>
        {(_) => {
          const m = meta()!
          return (
            <button
              type="button"
              onClick={props.onClick}
              class="inline-flex items-center gap-1.5"
              style={{
                padding: '2px 8px',
                'border-radius': '999px',
                background: m.varSoft,
                color: m.varColor,
                'font-size': '11px',
                'font-weight': 500,
                'line-height': 1.4,
                cursor: interactive() ? 'pointer' : 'default',
              }}
            >
              <span
                style={{
                  width: '6px',
                  height: '6px',
                  'border-radius': '50%',
                  background: m.varColor,
                }}
              />
              {m.label}
            </button>
          )
        }}
      </Match>
    </Switch>
  )
}
