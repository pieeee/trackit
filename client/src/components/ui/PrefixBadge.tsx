import type { Component } from 'solid-js'

export const PrefixBadge: Component<{
  prefix: string
  size?: 'sm' | 'md' | 'lg'
}> = (props) => {
  const s = () =>
    props.size === 'lg'
      ? { h: 28, fs: 11, px: 10 }
      : props.size === 'sm'
        ? { h: 18, fs: 9.5, px: 6 }
        : { h: 22, fs: 10.5, px: 8 }
  return (
    <span
      class="mono inline-flex items-center justify-center"
      style={{
        height: `${s().h}px`,
        padding: `0 ${s().px}px`,
        background: 'var(--surface-2)',
        color: 'var(--ink-2)',
        border: '1px solid var(--hairline)',
        'border-radius': '4px',
        'font-size': `${s().fs}px`,
        'font-weight': 600,
        'letter-spacing': '0.06em',
      }}
    >
      {props.prefix}
    </span>
  )
}
