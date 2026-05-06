import type { Component } from 'solid-js'

export const Logo: Component = () => (
  <div
    class="inline-flex items-center justify-center"
    style={{
      width: '24px',
      height: '24px',
      'flex-shrink': 0,
      'border-radius': '5px',
      background: 'var(--ink)',
      color: 'var(--bg)',
    }}
  >
    <svg width="14" height="14" viewBox="0 0 16 16" fill="none">
      <rect x="2" y="2" width="5" height="5" rx="1" fill="currentColor" opacity="0.4" />
      <rect x="9" y="2" width="5" height="5" rx="1" fill="currentColor" opacity="0.7" />
      <rect x="2" y="9" width="5" height="5" rx="1" fill="currentColor" />
      <rect x="9" y="9" width="5" height="5" rx="1" fill="var(--accent)" />
    </svg>
  </div>
)
