import { Search, Plus } from 'lucide-solid'
import {
  For,
  Show,
  createEffect,
  createMemo,
  createSignal,
  type JSX,
} from 'solid-js'

export interface ComboboxProps<T> {
  items: T[]
  getKey: (item: T) => string | number
  getLabel: (item: T) => string
  renderItem?: (item: T, active: boolean) => JSX.Element
  placeholder?: string
  emptyLabel?: string
  allowCreate?: boolean
  createLabel?: string
  autoFocus?: boolean
  onSelect: (item: T) => void
  onCreate?: (label: string) => void
}

export function Combobox<T>(props: ComboboxProps<T>): JSX.Element {
  const [q, setQ] = createSignal('')
  const [hi, setHi] = createSignal(0)
  let inputRef: HTMLInputElement | undefined

  createEffect(() => {
    if (props.autoFocus) {
      requestAnimationFrame(() => inputRef?.focus())
    }
  })

  const filtered = createMemo(() => {
    const Q = q().trim().toLowerCase()
    if (!Q) return props.items
    return props.items.filter((i) => props.getLabel(i).toLowerCase().includes(Q))
  })
  const exact = () =>
    filtered().some(
      (i) => props.getLabel(i).toLowerCase() === q().trim().toLowerCase(),
    )
  const showCreate = () => !!props.allowCreate && q().trim() !== '' && !exact()
  const total = () => filtered().length + (showCreate() ? 1 : 0)

  const choose = (idx: number) => {
    if (showCreate() && idx === filtered().length) {
      props.onCreate?.(q().trim())
      setQ('')
      setHi(0)
      return
    }
    const item = filtered()[idx]
    if (item) {
      props.onSelect(item)
      setQ('')
      setHi(0)
    }
  }

  return (
    <div style={{ width: '280px', overflow: 'hidden' }}>
      <div
        class="flex items-center gap-1.5"
        style={{
          padding: '6px 10px',
          'border-bottom': '1px solid var(--hairline)',
        }}
      >
        <Search size={12} style={{ color: 'var(--ink-3)', 'flex-shrink': 0 }} />
        <input
          ref={inputRef}
          value={q()}
          placeholder={props.placeholder ?? 'Search…'}
          onInput={(e) => {
            setQ(e.currentTarget.value)
            setHi(0)
          }}
          onKeyDown={(e) => {
            if (e.key === 'ArrowDown') {
              e.preventDefault()
              setHi((h) => Math.min(total() - 1, h + 1))
            } else if (e.key === 'ArrowUp') {
              e.preventDefault()
              setHi((h) => Math.max(0, h - 1))
            } else if (e.key === 'Enter') {
              e.preventDefault()
              choose(hi())
            }
          }}
          style={{
            flex: 1,
            border: 'none',
            outline: 'none',
            background: 'transparent',
            'font-size': '12.5px',
            padding: '2px 0',
          }}
        />
      </div>
      <div style={{ 'max-height': '240px', 'overflow-y': 'auto', padding: '4px' }}>
        <Show when={filtered().length === 0 && !showCreate()}>
          <div
            style={{
              padding: '10px 8px',
              'font-size': '12px',
              'text-align': 'center',
              color: 'var(--ink-3)',
            }}
          >
            {props.emptyLabel ?? 'No matches'}
          </div>
        </Show>
        <For each={filtered()}>
          {(it, i) => (
            <div
              onMouseEnter={() => setHi(i())}
              onClick={() => choose(i())}
              style={{
                padding: '5px 8px',
                'border-radius': '4px',
                cursor: 'pointer',
                background: hi() === i() ? 'var(--surface-2)' : 'transparent',
                'font-size': '12.5px',
              }}
            >
              {props.renderItem ? props.renderItem(it, hi() === i()) : props.getLabel(it)}
            </div>
          )}
        </For>
        <Show when={showCreate()}>
          <div
            onMouseEnter={() => setHi(filtered().length)}
            onClick={() => choose(filtered().length)}
            class="flex items-center gap-2"
            style={{
              padding: '5px 8px',
              'border-radius': '4px',
              cursor: 'pointer',
              background:
                hi() === filtered().length ? 'var(--surface-2)' : 'transparent',
              'font-size': '12.5px',
              color: 'var(--accent-ink)',
              'border-top':
                filtered().length > 0 ? '1px solid var(--hairline-soft)' : 'none',
              'margin-top': filtered().length > 0 ? '4px' : 0,
            }}
          >
            <Plus size={11} />
            <span>
              {props.createLabel ?? 'Create'}{' '}
              <span class="mono" style={{ color: 'var(--accent-ink)', 'font-weight': 600 }}>
                "{q().trim()}"
              </span>
            </span>
          </div>
        </Show>
      </div>
    </div>
  )
}
