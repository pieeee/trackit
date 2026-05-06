import { useNavigate, useParams } from '@solidjs/router'
import {
  Check,
  Filter,
  Plus,
  ArrowDownUp,
  Layout,
  List as ListIcon,
  Settings as SettingsIcon,
  Tag,
} from 'lucide-solid'
import {
  For,
  Show,
  createMemo,
  createSignal,
  type Component,
  type JSX,
} from 'solid-js'
import { TicketCard } from '~/components/TicketCard'
import { TicketRow } from '~/components/TicketRow'
import { Button } from '~/components/ui/Button'
import { EmptyState } from '~/components/ui/EmptyState'
import { Popover } from '~/components/ui/Popover'
import { PrefixBadge } from '~/components/ui/PrefixBadge'
import { PriorityBars } from '~/components/ui/PriorityBadge'
import { StatusGlyph } from '~/components/ui/StatusGlyph'
import { TagChip } from '~/components/ui/TagChip'
import { useProject } from '~/hooks/useProjects'
import { useProjectTags } from '~/hooks/useProjectTags'
import { useTickets, useUpdateTicket } from '~/hooks/useTickets'
import { ApiError } from '~/services'
import { useToast } from '~/store/toast'
import { useUiState } from '~/store/uiState'
import {
  PRIORITIES,
  STATUSES,
  type Priority,
  type Status,
  type Ticket,
} from '~/types/api'

const ProjectBoardPage: Component = () => {
  const params = useParams()
  const navigate = useNavigate()
  const ui = useUiState()
  const toast = useToast()

  const projectId = () => Number(params.id)
  const project = useProject(projectId)
  const tags = useProjectTags(projectId)
  const tickets = useTickets(() => ({ project_id: projectId() }))
  const updateTicket = useUpdateTicket()

  const [view, setView] = createSignal<'board' | 'list'>('board')
  const [filterPriority, setFilterPriority] = createSignal<Priority[]>([])
  const [filterTags, setFilterTags] = createSignal<number[]>([])
  const [sortBy, setSortBy] = createSignal<'updated' | 'priority'>('updated')
  const [draggingId, setDraggingId] = createSignal<number | null>(null)
  const [dropTarget, setDropTarget] = createSignal<Status | null>(null)
  const [openMenu, setOpenMenu] = createSignal<null | 'pri' | 'tags' | 'sort'>(null)

  const filtered = createMemo(() => {
    let t = tickets.data ?? []
    if (filterPriority().length)
      t = t.filter((x) => filterPriority().includes(x.priority))
    if (filterTags().length)
      t = t.filter((x) =>
        x.tags.some((tag) => filterTags().includes(tag.id)),
      )
    if (sortBy() === 'priority') {
      const order: Record<Priority, number> = { high: 0, medium: 1, low: 2 }
      t = [...t].sort((a, b) => order[a.priority] - order[b.priority])
    } else {
      t = [...t].sort((a, b) => b.updated_at.localeCompare(a.updated_at))
    }
    return t
  })

  const byStatus = createMemo(() => {
    const out: Record<Status, Ticket[]> = {
      todo: [],
      'in-progress': [],
      'in-review': [],
      done: [],
    }
    for (const t of filtered()) out[t.status].push(t)
    return out
  })

  const handleDrop = async (status: Status) => {
    const id = draggingId()
    setDraggingId(null)
    setDropTarget(null)
    if (id == null) return
    const ticket = (tickets.data ?? []).find((x) => x.id === id)
    if (!ticket || ticket.status === status) return
    try {
      await updateTicket.mutateAsync({ id, data: { status } })
      toast.push(
        `Moved to ${STATUSES.find((s) => s.id === status)!.label}`,
        'success',
      )
    } catch (err) {
      toast.push(
        err instanceof ApiError ? err.detail : 'Move failed',
        'error',
      )
    }
  }

  return (
    <Show
      when={project.data}
      fallback={
        <div style={{ padding: '40px', color: 'var(--ink-3)' }}>
          {project.isLoading ? 'Loading project…' : 'Project not found.'}
        </div>
      }
    >
      {(proj) => (
        <div class="flex flex-col h-full overflow-hidden">
          <div
            class="flex items-center"
            style={{
              padding: '20px 24px 12px',
              gap: '12px',
              'border-bottom': '1px solid var(--hairline-soft)',
            }}
          >
            <PrefixBadge prefix={proj().prefix} size="lg" />
            <div class="flex-1 min-w-0">
              <div
                style={{
                  'font-size': '18px',
                  'font-weight': 600,
                  'letter-spacing': '-0.01em',
                }}
              >
                {proj().name}
              </div>
              <Show when={proj().description}>
                <div style={{ color: 'var(--ink-3)', 'font-size': '12.5px' }}>
                  {proj().description}
                </div>
              </Show>
            </div>
            <Button
              variant="ghost"
              icon={<SettingsIcon size={13} />}
              title="Project settings"
              onClick={() => navigate(`/projects/${projectId()}/settings`)}
            />
            <Button
              variant="primary"
              icon={<Plus size={13} />}
              onClick={() => ui.setNewTicket({ projectId: projectId() })}
            >
              New ticket
            </Button>
          </div>

          {/* Toolbar */}
          <div
            class="flex items-center"
            style={{
              padding: '8px 24px',
              gap: '6px',
              'border-bottom': '1px solid var(--hairline-soft)',
              height: '44px',
            }}
          >
            <Popover
              open={openMenu() === 'pri'}
              onOpenChange={(o) => setOpenMenu(o ? 'pri' : null)}
              trigger={
                <button style={toolbarBtn(filterPriority().length > 0)}>
                  <Filter size={11} />
                  Priority
                  <Show when={filterPriority().length > 0}>
                    <span style={pillCount}>{filterPriority().length}</span>
                  </Show>
                </button>
              }
            >
              <div style={{ padding: '4px', 'min-width': '180px' }}>
                <For each={PRIORITIES}>
                  {(p) => (
                    <div
                      class="flex items-center gap-2 cursor-pointer"
                      style={menuItem()}
                      onClick={() =>
                        setFilterPriority((prev) =>
                          prev.includes(p.id)
                            ? prev.filter((x) => x !== p.id)
                            : [...prev, p.id],
                        )
                      }
                    >
                      <span style={{ width: '12px', display: 'inline-flex' }}>
                        <Show when={filterPriority().includes(p.id)}>
                          <Check size={11} />
                        </Show>
                      </span>
                      <PriorityBars priority={p.id} />
                      {p.label}
                    </div>
                  )}
                </For>
              </div>
            </Popover>

            <Popover
              open={openMenu() === 'tags'}
              onOpenChange={(o) => setOpenMenu(o ? 'tags' : null)}
              trigger={
                <button style={toolbarBtn(filterTags().length > 0)}>
                  <Tag size={11} />
                  Tag
                  <Show when={filterTags().length > 0}>
                    <span style={pillCount}>{filterTags().length}</span>
                  </Show>
                </button>
              }
            >
              <div style={{ padding: '4px', 'min-width': '200px' }}>
                <Show when={(tags.data ?? []).length === 0}>
                  <div
                    style={{
                      padding: '8px 12px',
                      'font-size': '12px',
                      color: 'var(--ink-3)',
                    }}
                  >
                    No tags in this project.
                  </div>
                </Show>
                <For each={tags.data}>
                  {(t) => (
                    <div
                      class="flex items-center gap-2 cursor-pointer"
                      style={menuItem()}
                      onClick={() =>
                        setFilterTags((prev) =>
                          prev.includes(t.id)
                            ? prev.filter((x) => x !== t.id)
                            : [...prev, t.id],
                        )
                      }
                    >
                      <span style={{ width: '12px', display: 'inline-flex' }}>
                        <Show when={filterTags().includes(t.id)}>
                          <Check size={11} />
                        </Show>
                      </span>
                      <TagChip label={t.tag} size="sm" />
                    </div>
                  )}
                </For>
              </div>
            </Popover>

            <Show when={filterPriority().length + filterTags().length > 0}>
              <button
                style={{ ...toolbarBtn(false), color: 'var(--ink-3)' }}
                onClick={() => {
                  setFilterPriority([])
                  setFilterTags([])
                }}
              >
                Clear
              </button>
            </Show>

            <div class="flex-1" />

            <span
              class="mono"
              style={{
                color: 'var(--ink-4)',
                'font-size': '11px',
                'margin-right': '4px',
              }}
            >
              {filtered().length}
              {filtered().length !== (tickets.data ?? []).length
                ? `/${(tickets.data ?? []).length}`
                : ''}
            </span>

            <Popover
              open={openMenu() === 'sort'}
              onOpenChange={(o) => setOpenMenu(o ? 'sort' : null)}
              placement="bottom-end"
              trigger={
                <button style={toolbarBtn(false)}>
                  <ArrowDownUp size={11} />
                  Sort: {sortBy() === 'priority' ? 'Priority' : 'Updated'}
                </button>
              }
            >
              <div style={{ padding: '4px', 'min-width': '200px' }}>
                <div
                  class="flex items-center gap-2 cursor-pointer"
                  style={menuItem()}
                  onClick={() => {
                    setSortBy('updated')
                    setOpenMenu(null)
                  }}
                >
                  <span style={{ width: '12px' }}>
                    <Show when={sortBy() === 'updated'}>
                      <Check size={11} />
                    </Show>
                  </span>
                  Recently updated
                </div>
                <div
                  class="flex items-center gap-2 cursor-pointer"
                  style={menuItem()}
                  onClick={() => {
                    setSortBy('priority')
                    setOpenMenu(null)
                  }}
                >
                  <span style={{ width: '12px' }}>
                    <Show when={sortBy() === 'priority'}>
                      <Check size={11} />
                    </Show>
                  </span>
                  Priority (high → low)
                </div>
              </div>
            </Popover>

            <div
              class="flex"
              style={{
                background: 'var(--surface-2)',
                'border-radius': '5px',
                padding: '2px',
                'margin-left': '4px',
              }}
            >
              <button onClick={() => setView('board')} style={viewToggle(view() === 'board')}>
                <Layout size={12} />
                Board
              </button>
              <button onClick={() => setView('list')} style={viewToggle(view() === 'list')}>
                <ListIcon size={12} />
                List
              </button>
            </div>
          </div>

          <Show
            when={view() === 'board'}
            fallback={
              <ListView
                tickets={filtered()}
                projectPrefix={proj().prefix}
                onOpenTicket={(id) => ui.setOpenTicketId(id)}
              />
            }
          >
            <div
              style={{
                flex: 1,
                'overflow-x': 'auto',
                'overflow-y': 'hidden',
                padding: '12px 24px 24px',
              }}
            >
              <div
                class="board-cols"
                style={{
                  display: 'grid',
                  'grid-template-columns': 'repeat(4, minmax(260px, 1fr))',
                  gap: '12px',
                  height: '100%',
                  'min-width': '1080px',
                }}
              >
                <For each={STATUSES}>
                  {(s) => {
                    const isHot = () =>
                      dropTarget() === s.id && draggingId() != null
                    return (
                      <div
                        onDragOver={(e) => {
                          e.preventDefault()
                          setDropTarget(s.id)
                        }}
                        onDrop={(e) => {
                          e.preventDefault()
                          handleDrop(s.id)
                        }}
                        class="flex flex-col"
                        style={{
                          background: isHot() ? s.varSoft : 'transparent',
                          'border-radius': '8px',
                          transition: 'background var(--t-fast)',
                          height: '100%',
                          'min-height': 0,
                        }}
                      >
                        <div
                          class="flex items-center"
                          style={{ padding: '4px 8px 8px', gap: '8px' }}
                        >
                          <StatusGlyph status={s.id} />
                          <span
                            style={{
                              'font-size': '12.5px',
                              'font-weight': 600,
                              color: 'var(--ink)',
                            }}
                          >
                            {s.label}
                          </span>
                          <span
                            class="mono"
                            style={{ color: 'var(--ink-4)', 'font-size': '10.5px' }}
                          >
                            {byStatus()[s.id].length}
                          </span>
                          <div class="flex-1" />
                          <button
                            onClick={() =>
                              ui.setNewTicket({
                                projectId: projectId(),
                                status: s.id,
                              })
                            }
                            title="New ticket"
                            style={{
                              color: 'var(--ink-3)',
                              padding: '4px',
                              'border-radius': '4px',
                            }}
                          >
                            <Plus size={12} />
                          </button>
                        </div>
                        <div
                          class="flex flex-col"
                          style={{
                            padding: '4px 4px 12px',
                            flex: 1,
                            'min-height': 0,
                            'overflow-y': 'auto',
                            gap: '6px',
                          }}
                        >
                          <Show
                            when={byStatus()[s.id].length > 0}
                            fallback={
                              <button
                                onClick={() =>
                                  ui.setNewTicket({
                                    projectId: projectId(),
                                    status: s.id,
                                  })
                                }
                                class="flex flex-col items-center"
                                style={{
                                  border: '1px dashed var(--hairline-strong)',
                                  'border-radius': '6px',
                                  padding: '12px 8px',
                                  color: 'var(--ink-4)',
                                  'font-size': '11.5px',
                                  gap: '4px',
                                }}
                              >
                                <Plus size={12} />
                                No tickets · add one
                              </button>
                            }
                          >
                            <For each={byStatus()[s.id]}>
                              {(t) => (
                                <TicketCard
                                  ticket={t}
                                  projectPrefix={proj().prefix}
                                  showDescription={false}
                                  dragging={draggingId() === t.id}
                                  onClick={() => ui.setOpenTicketId(t.id)}
                                  onDragStart={(e) => {
                                    e.dataTransfer!.effectAllowed = 'move'
                                    setDraggingId(t.id)
                                  }}
                                  onDragEnd={() => {
                                    setDraggingId(null)
                                    setDropTarget(null)
                                  }}
                                />
                              )}
                            </For>
                          </Show>
                        </div>
                      </div>
                    )
                  }}
                </For>
              </div>
            </div>
          </Show>
        </div>
      )}
    </Show>
  )
}

const ListView: Component<{
  tickets: Ticket[]
  projectPrefix: string
  onOpenTicket: (id: number) => void
}> = (props) => (
  <div style={{ flex: 1, 'overflow-y': 'auto' }}>
    <div
      class="flex items-center sticky top-0 z-10"
      style={{
        gap: '12px',
        padding: '0 16px',
        height: '30px',
        'border-bottom': '1px solid var(--hairline)',
        background: 'var(--bg)',
        'font-size': '10.5px',
        'font-weight': 600,
        'text-transform': 'uppercase',
        'letter-spacing': '0.05em',
        color: 'var(--ink-3)',
      }}
    >
      <span class="mono" style={{ width: '72px', 'flex-shrink': 0 }}>
        Key
      </span>
      <span style={{ width: '18px', 'flex-shrink': 0 }} />
      <span class="flex-1">Title</span>
      <span style={{ width: '24px' }}>Pri</span>
      <span style={{ width: '160px' }}>Tags</span>
      <span style={{ width: '36px' }}>Blk</span>
      <span style={{ width: '64px', 'text-align': 'right' }}>Updated</span>
    </div>
    <Show
      when={props.tickets.length > 0}
      fallback={
        <EmptyState
          title="No tickets match these filters"
          body="Try clearing the filters or creating a new ticket."
        />
      }
    >
      <For each={props.tickets}>
        {(t) => (
          <TicketRow
            ticket={t}
            projectPrefix={props.projectPrefix}
            onClick={() => props.onOpenTicket(t.id)}
          />
        )}
      </For>
    </Show>
  </div>
)

const toolbarBtn = (active: boolean): JSX.CSSProperties => ({
  display: 'inline-flex',
  'align-items': 'center',
  gap: '5px',
  height: '26px',
  padding: '0 8px',
  background: active ? 'var(--accent-soft)' : 'transparent',
  color: active ? 'var(--accent-ink)' : 'var(--ink-2)',
  border: '1px solid',
  'border-color': active ? 'transparent' : 'var(--hairline)',
  'border-radius': '4px',
  'font-size': '12px',
  'font-weight': 500,
})

const pillCount: JSX.CSSProperties = {
  display: 'inline-flex',
  'align-items': 'center',
  'justify-content': 'center',
  'min-width': '16px',
  height: '14px',
  padding: '0 4px',
  background: 'var(--accent)',
  color: 'white',
  'border-radius': '7px',
  'font-size': '10px',
  'font-weight': 600,
  'font-family': 'var(--font-mono)',
}

const viewToggle = (active: boolean): JSX.CSSProperties => ({
  display: 'inline-flex',
  'align-items': 'center',
  gap: '4px',
  height: '22px',
  padding: '0 8px',
  background: active ? 'var(--surface)' : 'transparent',
  color: active ? 'var(--ink)' : 'var(--ink-3)',
  'border-radius': '3px',
  'font-size': '11.5px',
  'font-weight': 500,
  'box-shadow': active ? '0 1px 2px rgb(0 0 0 / 0.04)' : 'none',
})

const menuItem = (): JSX.CSSProperties => ({
  padding: '5px 8px',
  'border-radius': '4px',
  'font-size': '12.5px',
})

export default ProjectBoardPage
