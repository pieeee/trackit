import { Index, Show, type Component } from 'solid-js'
import { PRIORITIES, type Priority } from '~/types/api'

export const PriorityBars: Component<{ priority: Priority; size?: number }> = (
  props,
) => {
  const size = () => props.size ?? 12
  const lvl = () =>
    props.priority === 'high' ? 3 : props.priority === 'medium' ? 2 : 1
  const c = () =>
    props.priority === 'high'
      ? 'var(--pri-high)'
      : props.priority === 'medium'
        ? 'var(--pri-med)'
        : 'var(--pri-low)'

  return (
    <span
      class="inline-flex items-end"
      style={{ gap: '1.5px', height: `${size()}px` }}
    >
      <Index each={[0, 1, 2]}>
        {(_, i) => (
          <span
            style={{
              width: '2.5px',
              height: `${((i + 1) / 3) * size()}px`,
              background: i < lvl() ? c() : 'var(--ink-4)',
              'border-radius': '1px',
              opacity: i < lvl() ? 1 : 0.35,
            }}
          />
        )}
      </Index>
    </span>
  )
}

export const PriorityBadge: Component<{
  priority: Priority
  showLabel?: boolean
  onClick?: (e: MouseEvent) => void
}> = (props) => {
  const meta = () => PRIORITIES.find((p) => p.id === props.priority)
  const interactive = () => !!props.onClick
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
      <PriorityBars priority={props.priority} />
      <Show when={(props.showLabel ?? true) && meta()}>
        {meta()!.label}
      </Show>
    </button>
  )
}
