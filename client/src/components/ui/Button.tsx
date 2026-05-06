import {
  splitProps,
  type Component,
  type ComponentProps,
  type JSX,
} from 'solid-js'
import { cn } from '~/lib/cn'

type Variant = 'primary' | 'secondary' | 'ghost' | 'subtle' | 'danger'
type Size = 'sm' | 'md' | 'lg'

export interface ButtonProps extends ComponentProps<'button'> {
  variant?: Variant
  size?: Size
  icon?: JSX.Element
  kbd?: string
  danger?: boolean
}

const sizeClass: Record<Size, string> = {
  sm: 'h-6 px-2 text-[12px] gap-[5px]',
  md: 'h-7 px-2.5 text-[12.5px] gap-1.5',
  lg: 'h-8 px-3 text-[13px] gap-[7px]',
}

export const Button: Component<ButtonProps> = (props) => {
  const [local, rest] = splitProps(props, [
    'variant',
    'size',
    'icon',
    'kbd',
    'danger',
    'children',
    'class',
    'style',
    'type',
  ])

  const variant: Variant = local.variant ?? 'ghost'
  const size: Size = local.size ?? 'md'

  const styleByVariant: Record<Variant, JSX.CSSProperties> = {
    primary: {
      background: local.danger ? 'oklch(58% 0.18 25)' : 'var(--accent)',
      color: 'white',
      border: '1px solid transparent',
    },
    secondary: {
      background: 'var(--surface)',
      color: 'var(--ink)',
      border: '1px solid var(--hairline-strong)',
    },
    ghost: {
      background: 'transparent',
      color: 'var(--ink-2)',
      border: '1px solid transparent',
    },
    subtle: {
      background: 'var(--surface-2)',
      color: 'var(--ink)',
      border: '1px solid transparent',
    },
    danger: {
      background: 'transparent',
      color: 'oklch(55% 0.18 25)',
      border: '1px solid oklch(55% 0.18 25 / 0.4)',
    },
  }

  return (
    <button
      type={local.type ?? 'button'}
      {...rest}
      class={cn(
        'inline-flex items-center justify-center font-medium rounded-[5px] transition-[background,border-color] disabled:opacity-50 disabled:cursor-not-allowed',
        sizeClass[size],
        local.class,
      )}
      style={{ ...styleByVariant[variant], ...(local.style as object) }}
    >
      {local.icon}
      {local.children}
      {local.kbd && (
        <span class="kbd" style={{ 'margin-left': '2px' }}>
          {local.kbd}
        </span>
      )}
    </button>
  )
}
