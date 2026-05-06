import { Match, Switch, type Component } from 'solid-js'
import type { Status } from '~/types/api'

export const StatusGlyph: Component<{ status: Status; size?: number }> = (
  props,
) => {
  const size = () => props.size ?? 12
  const color = () =>
    props.status === 'in-progress'
      ? 'var(--status-progress)'
      : props.status === 'in-review'
        ? 'var(--status-review)'
        : props.status === 'done'
          ? 'var(--status-done)'
          : 'var(--status-todo)'

  return (
    <span class="inline-flex" style={{ color: color() }}>
      <Switch>
        <Match when={props.status === 'todo'}>
          <svg
            width={size()}
            height={size()}
            viewBox="0 0 16 16"
            fill="none"
            stroke="currentColor"
            stroke-width="1.6"
          >
            <circle cx="8" cy="8" r="6" />
          </svg>
        </Match>
        <Match when={props.status === 'in-progress'}>
          <svg
            width={size()}
            height={size()}
            viewBox="0 0 16 16"
            fill="none"
            stroke="currentColor"
            stroke-width="1.6"
          >
            <circle cx="8" cy="8" r="6" />
            <path d="M8 2 A6 6 0 0 1 14 8 L8 8 Z" fill="currentColor" />
          </svg>
        </Match>
        <Match when={props.status === 'in-review'}>
          <svg
            width={size()}
            height={size()}
            viewBox="0 0 16 16"
            fill="none"
            stroke="currentColor"
            stroke-width="1.6"
          >
            <circle cx="8" cy="8" r="6" />
            <path
              d="M8 2 A6 6 0 0 1 14 8 A6 6 0 0 1 8 14 Z"
              fill="currentColor"
            />
          </svg>
        </Match>
        <Match when={props.status === 'done'}>
          <svg
            width={size()}
            height={size()}
            viewBox="0 0 16 16"
            fill="currentColor"
            stroke="none"
          >
            <circle cx="8" cy="8" r="6" />
            <path
              d="M5 8.2l2.2 2.2L11 6.5"
              stroke="var(--surface)"
              stroke-width="1.6"
              stroke-linecap="round"
              stroke-linejoin="round"
              fill="none"
            />
          </svg>
        </Match>
      </Switch>
    </span>
  )
}
