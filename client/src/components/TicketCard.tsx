import { CircleSlash } from 'lucide-solid'
import { For, Show, type Component } from 'solid-js'
import { TagChip } from './ui/TagChip'
import { PriorityBars } from './ui/PriorityBadge'
import type { Ticket } from '~/types/api'

export const TicketCard: Component<{
  ticket: Ticket
  projectPrefix: string
  showDescription: boolean
  dragging?: boolean
  onClick: () => void
  onDragStart?: (e: DragEvent) => void
  onDragEnd?: (e: DragEvent) => void
}> = (props) => {
  const visibleTags = () => props.ticket.tags.slice(0, 2)
  const extra = () => props.ticket.tags.length - visibleTags().length
  const blockerCount = () => props.ticket.blockers.length

  return (
    <div
      draggable
      onDragStart={props.onDragStart}
      onDragEnd={props.onDragEnd}
      onClick={props.onClick}
      style={{
        background: 'var(--surface)',
        border: '1px solid var(--hairline)',
        'border-radius': '6px',
        padding: 'var(--card-pad)',
        cursor: 'pointer',
        transition:
          'border-color var(--t-fast) var(--ease), transform var(--t-fast) var(--ease)',
        opacity: props.dragging ? 0.4 : 1,
        'box-shadow': 'var(--shadow-flat)',
      }}
    >
      <div class="flex items-center justify-between" style={{ 'margin-bottom': '6px' }}>
        <span
          class="mono"
          style={{
            'font-size': '10.5px',
            color: 'var(--ink-4)',
            'letter-spacing': '0.04em',
          }}
        >
          {props.projectPrefix}-{props.ticket.id}
        </span>
        <PriorityBars priority={props.ticket.priority} />
      </div>
      <div
        style={{
          'font-size': '13px',
          'font-weight': 500,
          color: 'var(--ink)',
          'line-height': 1.4,
          'margin-bottom':
            props.showDescription && props.ticket.description ? '4px' : '8px',
        }}
      >
        {props.ticket.title}
      </div>
      <Show when={props.showDescription && props.ticket.description}>
        <div
          style={{
            color: 'var(--ink-3)',
            'font-size': '11.5px',
            'margin-bottom': '8px',
            'line-height': 1.45,
            display: '-webkit-box',
            '-webkit-line-clamp': 2,
            '-webkit-box-orient': 'vertical',
            overflow: 'hidden',
          }}
        >
          {props.ticket.description}
        </div>
      </Show>
      <Show when={visibleTags().length > 0 || blockerCount() > 0}>
        <div class="flex flex-wrap items-center" style={{ gap: '4px' }}>
          <For each={visibleTags()}>{(t) => <TagChip label={t.tag} size="sm" />}</For>
          <Show when={extra() > 0}>
            <span
              class="mono"
              style={{
                'font-size': '10.5px',
                color: 'var(--ink-3)',
                'align-self': 'center',
              }}
            >
              +{extra()}
            </span>
          </Show>
          <Show when={blockerCount() > 0}>
            <span
              class="mono inline-flex items-center"
              style={{
                gap: '3px',
                'font-size': '10.5px',
                color: 'var(--ink-3)',
                'margin-left': 'auto',
                padding: '2px 5px',
                background: 'var(--surface-2)',
                'border-radius': '3px',
              }}
            >
              <CircleSlash size={10} />
              {blockerCount()}
            </span>
          </Show>
        </div>
      </Show>
    </div>
  )
}
