import { useNavigate } from '@solidjs/router'
import { Search } from 'lucide-solid'
import {
  For,
  Show,
  createMemo,
  createSignal,
  type Component,
} from 'solid-js'
import { Portal } from 'solid-js/web'
import { PrefixBadge } from '~/components/ui/PrefixBadge'
import { PriorityBars } from '~/components/ui/PriorityBadge'
import { StatusGlyph } from '~/components/ui/StatusGlyph'
import { useProjects } from '~/hooks/useProjects'
import { useTickets } from '~/hooks/useTickets'
import { useUiState } from '~/store/uiState'

type Result =
  | { kind: 'header'; label: string }
  | { kind: 'project'; id: number; prefix: string; name: string }
  | {
      kind: 'ticket'
      id: number
      title: string
      projectPrefix: string
      status: 'todo' | 'in-progress' | 'in-review' | 'done'
      priority: 'low' | 'medium' | 'high'
    }

export const SearchPalette: Component = () => {
  const ui = useUiState()
  const navigate = useNavigate()
  const projects = useProjects()
  const tickets = useTickets(() => ({}))

  const [q, setQ] = createSignal('')
  const [hi, setHi] = createSignal(0)
  let inputRef: HTMLInputElement | undefined

  const results = createMemo<Result[]>(() => {
    const allProjects = projects.data ?? []
    const allTickets = tickets.data ?? []
    const projectsByPrefix = new Map(allProjects.map((p) => [p.id, p.prefix]))
    const Q = q().trim().toLowerCase()
    const out: Result[] = []
    if (!Q) {
      const recent = [...allTickets]
        .sort((a, b) => b.updated_at.localeCompare(a.updated_at))
        .slice(0, 8)
      out.push({ kind: 'header', label: 'Projects' })
      for (const p of allProjects.slice(0, 4)) {
        out.push({ kind: 'project', id: p.id, prefix: p.prefix, name: p.name })
      }
      out.push({ kind: 'header', label: 'Recent tickets' })
      for (const t of recent) {
        out.push({
          kind: 'ticket',
          id: t.id,
          title: t.title,
          projectPrefix: projectsByPrefix.get(t.project_id) ?? '?',
          status: t.status,
          priority: t.priority,
        })
      }
      return out
    }
    const matchedProjects = allProjects.filter(
      (p) => p.name.toLowerCase().includes(Q) || p.prefix.toLowerCase().includes(Q),
    )
    const matchedTickets = allTickets.filter((t) =>
      t.title.toLowerCase().includes(Q),
    )
    if (matchedProjects.length) {
      out.push({ kind: 'header', label: 'Projects' })
      for (const p of matchedProjects)
        out.push({ kind: 'project', id: p.id, prefix: p.prefix, name: p.name })
    }
    if (matchedTickets.length) {
      out.push({ kind: 'header', label: 'Tickets' })
      for (const t of matchedTickets.slice(0, 12)) {
        out.push({
          kind: 'ticket',
          id: t.id,
          title: t.title,
          projectPrefix: projectsByPrefix.get(t.project_id) ?? '?',
          status: t.status,
          priority: t.priority,
        })
      }
    }
    return out
  })

  const selectables = () => results().filter((r) => r.kind !== 'header')

  const choose = (idx: number) => {
    const r = selectables()[idx]
    if (!r) return
    if (r.kind === 'project') {
      navigate(`/projects/${r.id}`)
      ui.setSearchOpen(false)
    } else if (r.kind === 'ticket') {
      ui.setOpenTicketId(r.id)
      ui.setSearchOpen(false)
    }
  }

  return (
    <Show when={ui.searchOpen()}>
      <Portal>
        <div
          class="modal-backdrop"
          onClick={() => ui.setSearchOpen(false)}
          style={{ 'align-items': 'flex-start', 'padding-top': '12vh' }}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            style={{
              background: 'var(--surface)',
              border: '1px solid var(--hairline-strong)',
              'border-radius': '10px',
              width: '560px',
              'max-width': '92vw',
              'max-height': '70vh',
              overflow: 'hidden',
              'box-shadow': 'var(--shadow-pop)',
              animation: 'scaleIn 140ms var(--ease)',
              display: 'flex',
              'flex-direction': 'column',
            }}
            ref={() => requestAnimationFrame(() => inputRef?.focus())}
          >
            <div
              class="flex items-center"
              style={{
                padding: '10px 14px',
                'border-bottom': '1px solid var(--hairline)',
                gap: '8px',
              }}
            >
              <Search size={14} style={{ color: 'var(--ink-3)' }} />
              <input
                ref={inputRef}
                value={q()}
                onInput={(e) => {
                  setQ(e.currentTarget.value)
                  setHi(0)
                }}
                placeholder="Search projects, tickets…"
                onKeyDown={(e) => {
                  if (e.key === 'ArrowDown') {
                    e.preventDefault()
                    setHi((h) => Math.min(selectables().length - 1, h + 1))
                  } else if (e.key === 'ArrowUp') {
                    e.preventDefault()
                    setHi((h) => Math.max(0, h - 1))
                  } else if (e.key === 'Enter') {
                    e.preventDefault()
                    choose(hi())
                  } else if (e.key === 'Escape') {
                    ui.setSearchOpen(false)
                  }
                }}
                style={{
                  flex: 1,
                  'font-size': '14px',
                  border: 'none',
                  outline: 'none',
                  background: 'transparent',
                }}
              />
              <span class="kbd">ESC</span>
            </div>
            <div style={{ 'overflow-y': 'auto', padding: '4px' }}>
              <Show when={results().length === 0}>
                <div
                  style={{
                    padding: '24px',
                    'font-size': '13px',
                    'text-align': 'center',
                    color: 'var(--ink-3)',
                  }}
                >
                  No matches.
                </div>
              </Show>
              <For each={results()}>
                {(r) => {
                  if (r.kind === 'header') {
                    return (
                      <div
                        style={{
                          padding: '8px 12px 4px',
                          'font-size': '10.5px',
                          'text-transform': 'uppercase',
                          'letter-spacing': '0.06em',
                          'font-weight': 600,
                          color: 'var(--ink-4)',
                        }}
                      >
                        {r.label}
                      </div>
                    )
                  }
                  const idx = selectables().indexOf(r)
                  const active = () => idx === hi()
                  if (r.kind === 'project') {
                    return (
                      <div
                        onMouseEnter={() => setHi(idx)}
                        onClick={() => choose(idx)}
                        class="flex items-center gap-2"
                        style={{
                          padding: '6px 10px',
                          'border-radius': '4px',
                          cursor: 'pointer',
                          background: active() ? 'var(--surface-2)' : 'transparent',
                          'font-size': '13px',
                        }}
                      >
                        <PrefixBadge prefix={r.prefix} size="sm" />
                        <span>{r.name}</span>
                      </div>
                    )
                  }
                  return (
                    <div
                      onMouseEnter={() => setHi(idx)}
                      onClick={() => choose(idx)}
                      class="flex items-center gap-2"
                      style={{
                        padding: '6px 10px',
                        'border-radius': '4px',
                        cursor: 'pointer',
                        background: active() ? 'var(--surface-2)' : 'transparent',
                        'font-size': '13px',
                      }}
                    >
                      <span
                        class="mono"
                        style={{
                          'font-size': '10.5px',
                          color: 'var(--ink-4)',
                          width: '64px',
                          'flex-shrink': 0,
                        }}
                      >
                        {r.projectPrefix}-{r.id}
                      </span>
                      <StatusGlyph status={r.status} size={11} />
                      <span class="flex-1 truncate">{r.title}</span>
                      <PriorityBars priority={r.priority} />
                    </div>
                  )
                }}
              </For>
            </div>
          </div>
        </div>
      </Portal>
    </Show>
  )
}
