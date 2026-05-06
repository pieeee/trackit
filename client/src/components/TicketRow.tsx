import { CircleSlash } from 'lucide-solid'
import { For, Show, type Component } from 'solid-js'
import { PriorityBars } from './ui/PriorityBadge'
import { StatusGlyph } from './ui/StatusGlyph'
import { TagChip } from './ui/TagChip'
import type { Ticket } from '~/types/api'
import { relativeTime } from '~/utils/time'

export const TicketRow: Component<{
  ticket: Ticket
  projectPrefix: string
  onClick: () => void
}> = (props) => {
  return (
    <div
      onClick={props.onClick}
      class="flex items-center cursor-pointer"
      style={{
        gap: '12px',
        padding: '0 16px',
        height: 'var(--row-h)',
        'border-bottom': '1px solid var(--hairline-soft)',
        transition: 'background var(--t-fast)',
      }}
    >
      <span
        class="mono"
        style={{
          'font-size': '11px',
          color: 'var(--ink-3)',
          width: '72px',
          'flex-shrink': 0,
        }}
      >
        {props.projectPrefix}-{props.ticket.id}
      </span>
      <span style={{ width: '18px', 'flex-shrink': 0 }}>
        <StatusGlyph status={props.ticket.status} />
      </span>
      <span
        class="flex-1 truncate"
        style={{ 'font-size': '12.5px', color: 'var(--ink)' }}
      >
        {props.ticket.title}
      </span>
      <PriorityBars priority={props.ticket.priority} />
      <div
        class="flex items-center"
        style={{
          gap: '3px',
          width: '160px',
          'flex-shrink': 0,
          overflow: 'hidden',
        }}
      >
        <For each={props.ticket.tags.slice(0, 2)}>
          {(t) => <TagChip label={t.tag} size="sm" />}
        </For>
        <Show when={props.ticket.tags.length > 2}>
          <span style={{ 'font-size': '10.5px', color: 'var(--ink-3)' }}>
            +{props.ticket.tags.length - 2}
          </span>
        </Show>
      </div>
      <span
        class="mono inline-flex items-center"
        style={{
          gap: '3px',
          width: '36px',
          'font-size': '11px',
          color: props.ticket.blockers.length ? 'var(--ink-3)' : 'var(--ink-4)',
        }}
      >
        <Show when={props.ticket.blockers.length > 0}>
          <CircleSlash size={10} />
          {props.ticket.blockers.length}
        </Show>
      </span>
      <span
        class="mono"
        style={{
          'font-size': '11px',
          color: 'var(--ink-3)',
          width: '64px',
          'flex-shrink': 0,
          'text-align': 'right',
        }}
      >
        {relativeTime(props.ticket.updated_at)}
      </span>
    </div>
  )
}
