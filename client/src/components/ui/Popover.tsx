import { Popover as KPopover } from '@kobalte/core/popover'
import type { Component, JSX } from 'solid-js'

export const Popover: Component<{
  open: boolean
  onOpenChange: (open: boolean) => void
  trigger: JSX.Element
  placement?:
    | 'bottom-start'
    | 'bottom-end'
    | 'top-start'
    | 'top-end'
    | 'right-start'
  children: JSX.Element
}> = (props) => {
  return (
    <KPopover
      open={props.open}
      onOpenChange={props.onOpenChange}
      placement={props.placement ?? 'bottom-start'}
      gutter={4}
    >
      <KPopover.Trigger as="span">{props.trigger}</KPopover.Trigger>
      <KPopover.Portal>
        <KPopover.Content
          style={{
            'z-index': 100,
            background: 'var(--surface)',
            border: '1px solid var(--hairline-strong)',
            'border-radius': '6px',
            'box-shadow': 'var(--shadow-pop)',
            animation: 'scaleIn 120ms var(--ease)',
          }}
        >
          {props.children}
        </KPopover.Content>
      </KPopover.Portal>
    </KPopover>
  )
}

export const Menu: Component<{
  children: JSX.Element
  minWidth?: number
}> = (props) => (
  <div style={{ padding: '4px', 'min-width': `${props.minWidth ?? 200}px` }}>
    {props.children}
  </div>
)

export const MenuItem: Component<{
  active?: boolean
  onClick?: () => void
  children: JSX.Element
  danger?: boolean
}> = (props) => (
  <div
    onClick={props.onClick}
    class="flex items-center gap-2 cursor-pointer"
    style={{
      padding: '5px 8px',
      'border-radius': '4px',
      'font-size': '12.5px',
      background: props.active ? 'var(--surface-2)' : 'transparent',
      color: props.danger ? 'oklch(55% 0.18 25)' : undefined,
      transition: 'background var(--t-fast)',
    }}
    onMouseEnter={(e) => {
      if (!props.active)
        (e.currentTarget as HTMLElement).style.background = 'var(--surface-2)'
    }}
    onMouseLeave={(e) => {
      if (!props.active)
        (e.currentTarget as HTMLElement).style.background = 'transparent'
    }}
  >
    {props.children}
  </div>
)
