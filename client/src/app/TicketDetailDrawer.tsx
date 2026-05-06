import {
  ChevronDown,
  MoreHorizontal,
  Plus,
  Trash2,
  X,
  ArrowRight,
} from 'lucide-solid'
import {
  For,
  Show,
  createEffect,
  createMemo,
  createSignal,
  onCleanup,
  onMount,
  type Component,
  type JSX,
} from 'solid-js'
import { Portal } from 'solid-js/web'
import { Button } from '~/components/ui/Button'
import { Combobox } from '~/components/ui/Combobox'
import { ConfirmDialog } from '~/components/ui/ConfirmDialog'
import { MarkdownEditor } from '~/components/ui/MarkdownEditor'
import { Popover } from '~/components/ui/Popover'
import { PrefixBadge } from '~/components/ui/PrefixBadge'
import { PriorityBars, PriorityBadge } from '~/components/ui/PriorityBadge'
import { StatusBadge } from '~/components/ui/StatusBadge'
import { StatusGlyph } from '~/components/ui/StatusGlyph'
import { TagChip } from '~/components/ui/TagChip'
import { useProjects } from '~/hooks/useProjects'
import { useCreateProjectTag, useProjectTags } from '~/hooks/useProjectTags'
import {
  useDeleteTicket,
  useTicket,
  useTickets,
  useUpdateTicket,
} from '~/hooks/useTickets'
import { renderMarkdown } from '~/lib/markdown'
import { ApiError } from '~/services'
import { useToast } from '~/store/toast'
import { useUiState } from '~/store/uiState'
import { PRIORITIES, STATUSES, type Status } from '~/types/api'
import { relativeTime } from '~/utils/time'

export const TicketDetailDrawer: Component = () => {
  const ui = useUiState()
  return (
    <Show when={ui.openTicketId() != null}>
      <Inner ticketId={ui.openTicketId()!} />
    </Show>
  )
}

const Inner: Component<{ ticketId: number }> = (props) => {
  const ui = useUiState()
  const toast = useToast()
  const ticket = useTicket(() => props.ticketId)
  const projects = useProjects()
  const projectId = () => ticket.data?.project_id
  const project = () => projects.data?.find((p) => p.id === projectId())
  const tags = useProjectTags(projectId)
  const projectTickets = useTickets(() => ({ project_id: projectId() }))

  const updateTicket = useUpdateTicket()
  const deleteTicket = useDeleteTicket()
  const createTag = useCreateProjectTag()

  const tagIds = () => ticket.data?.tags.map((t) => t.id) ?? []
  const blockerIds = () => ticket.data?.blockers.map((b) => b.id) ?? []

  const blocking = createMemo(() => {
    const all = projectTickets.data ?? []
    return all.filter(
      (t) =>
        t.id !== props.ticketId &&
        t.blockers?.some((b) => b.id === props.ticketId),
    )
  })

  const [editingTitle, setEditingTitle] = createSignal(false)
  const [titleDraft, setTitleDraft] = createSignal('')
  const [editingDesc, setEditingDesc] = createSignal(false)
  const [descDraft, setDescDraft] = createSignal('')
  const [confirmDelete, setConfirmDelete] = createSignal(false)
  const [openPop, setOpenPop] = createSignal<
    null | 'status' | 'pri' | 'tag' | 'block' | 'overflow'
  >(null)

  createEffect(() => {
    if (ticket.data) {
      setTitleDraft(ticket.data.title)
      setDescDraft(ticket.data.description ?? '')
    }
  })

  onMount(() => {
    const onKey = (e: KeyboardEvent) => {
      if (
        e.key === 'Escape' &&
        !editingTitle() &&
        !editingDesc() &&
        !confirmDelete()
      ) {
        ui.setOpenTicketId(null)
      }
    }
    document.addEventListener('keydown', onKey)
    onCleanup(() => document.removeEventListener('keydown', onKey))
  })

  const patch = async (data: Parameters<typeof updateTicket.mutateAsync>[0]['data']) => {
    try {
      await updateTicket.mutateAsync({ id: props.ticketId, data })
    } catch (err) {
      toast.push(
        err instanceof ApiError ? err.detail : 'Update failed',
        'error',
      )
    }
  }

  const saveTitle = () => {
    const t = ticket.data
    if (!t) return
    if (titleDraft().trim() && titleDraft().trim() !== t.title) {
      patch({ title: titleDraft().trim() })
    }
    setEditingTitle(false)
  }
  const saveDesc = () => {
    const t = ticket.data
    if (!t) return
    if (descDraft() !== (t.description ?? '')) {
      patch({ description: descDraft() })
    }
    setEditingDesc(false)
  }

  return (
    <Portal>
      <div
        onClick={() => ui.setOpenTicketId(null)}
        style={{
          position: 'fixed',
          inset: 0,
          background: 'rgb(20 18 14 / 0.32)',
          'z-index': 80,
          animation: 'fadeIn 180ms var(--ease)',
          'backdrop-filter': 'blur(2px)',
        }}
      />
      <aside
        class="flex flex-col"
        style={{
          position: 'fixed',
          top: 0,
          right: 0,
          bottom: 0,
          width: 'min(560px, 92vw)',
          background: 'var(--surface)',
          'border-left': '1px solid var(--hairline-strong)',
          'z-index': 81,
          animation: 'slideInPanel 220ms var(--ease)',
          'box-shadow': '-12px 0 40px rgb(0 0 0 / 0.06)',
        }}
      >
        <Show
          when={ticket.data && project()}
          fallback={
            <div style={{ padding: '40px', color: 'var(--ink-3)' }}>
              {ticket.isLoading ? 'Loading…' : 'Ticket not found.'}
            </div>
          }
        >
          {(() => {
            const t = ticket.data!
            const proj = project()!
            return (
              <>
                <div
                  class="flex items-center"
                  style={{
                    padding: '12px 16px',
                    gap: '10px',
                    'border-bottom': '1px solid var(--hairline-soft)',
                  }}
                >
                  <span
                    class="mono"
                    style={{
                      'font-size': '11px',
                      color: 'var(--ink-3)',
                      'letter-spacing': '0.05em',
                    }}
                  >
                    {proj.prefix}-{t.id}
                  </span>
                  <div class="flex-1" />
                  <Button
                    variant="ghost"
                    size="sm"
                    icon={<ArrowRight size={12} />}
                    kbd="ESC"
                    onClick={() => ui.setOpenTicketId(null)}
                  >
                    Close
                  </Button>
                  <Popover
                    open={openPop() === 'overflow'}
                    onOpenChange={(o) => setOpenPop(o ? 'overflow' : null)}
                    placement="bottom-end"
                    trigger={
                      <button
                        style={{
                          padding: '4px',
                          'border-radius': '4px',
                          color: 'var(--ink-3)',
                        }}
                      >
                        <MoreHorizontal size={14} />
                      </button>
                    }
                  >
                    <div style={{ padding: '4px', 'min-width': '180px' }}>
                      <div
                        class="flex items-center gap-2 cursor-pointer"
                        style={{
                          padding: '5px 8px',
                          'border-radius': '4px',
                          'font-size': '12.5px',
                          color: 'oklch(55% 0.18 25)',
                        }}
                        onClick={() => {
                          setOpenPop(null)
                          setConfirmDelete(true)
                        }}
                      >
                        <Trash2 size={11} /> Delete ticket
                      </div>
                    </div>
                  </Popover>
                </div>

                <div
                  style={{ flex: 1, 'overflow-y': 'auto', padding: '16px 24px 32px' }}
                >
                  <Show
                    when={editingTitle()}
                    fallback={
                      <h2
                        onClick={() => setEditingTitle(true)}
                        style={{
                          'font-size': '18px',
                          'font-weight': 600,
                          'line-height': 1.35,
                          'letter-spacing': '-0.005em',
                          margin: '0 -7px 14px',
                          padding: '4px 6px',
                          'border-radius': '4px',
                          cursor: 'text',
                          transition: 'background var(--t-fast)',
                        }}
                      >
                        {t.title}
                      </h2>
                    }
                  >
                    <textarea
                      autofocus
                      value={titleDraft()}
                      onInput={(e) => setTitleDraft(e.currentTarget.value)}
                      onBlur={saveTitle}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter' && !e.shiftKey) {
                          e.preventDefault()
                          saveTitle()
                        }
                        if (e.key === 'Escape') {
                          setTitleDraft(t.title)
                          setEditingTitle(false)
                        }
                      }}
                      style={{
                        width: '100%',
                        'font-size': '18px',
                        'font-weight': 600,
                        'line-height': 1.35,
                        'letter-spacing': '-0.005em',
                        border: '1px solid var(--hairline-strong)',
                        'border-radius': '4px',
                        padding: '4px 6px',
                        margin: '-4px -7px',
                        resize: 'none',
                        'min-height': '60px',
                        background: 'var(--surface-2)',
                      }}
                    />
                  </Show>

                  <div
                    style={{
                      display: 'grid',
                      'grid-template-columns': '90px 1fr',
                      'row-gap': '8px',
                      'column-gap': '12px',
                      margin: '20px 0',
                      'align-items': 'center',
                      'padding-top': '16px',
                      'border-top': '1px solid var(--hairline-soft)',
                    }}
                  >
                    <PropLabel>Status</PropLabel>
                    <div>
                      <Popover
                        open={openPop() === 'status'}
                        onOpenChange={(o) => setOpenPop(o ? 'status' : null)}
                        trigger={
                          <button style={propBtn()}>
                            <StatusBadge status={t.status} variant="pill" />
                            <ChevronDown size={10} style={{ color: 'var(--ink-3)' }} />
                          </button>
                        }
                      >
                        <div style={{ padding: '4px', 'min-width': '180px' }}>
                          <For each={STATUSES}>
                            {(s) => (
                              <div
                                class="flex items-center gap-2 cursor-pointer"
                                style={menuItemStyle()}
                                onClick={() => {
                                  patch({ status: s.id })
                                  setOpenPop(null)
                                }}
                              >
                                <StatusGlyph status={s.id} />
                                {s.label}
                              </div>
                            )}
                          </For>
                        </div>
                      </Popover>
                    </div>

                    <PropLabel>Priority</PropLabel>
                    <div>
                      <Popover
                        open={openPop() === 'pri'}
                        onOpenChange={(o) => setOpenPop(o ? 'pri' : null)}
                        trigger={
                          <button style={propBtn()}>
                            <PriorityBadge priority={t.priority} />
                            <ChevronDown size={10} style={{ color: 'var(--ink-3)' }} />
                          </button>
                        }
                      >
                        <div style={{ padding: '4px', 'min-width': '180px' }}>
                          <For each={PRIORITIES}>
                            {(p) => (
                              <div
                                class="flex items-center gap-2 cursor-pointer"
                                style={menuItemStyle()}
                                onClick={() => {
                                  patch({ priority: p.id })
                                  setOpenPop(null)
                                }}
                              >
                                <PriorityBars priority={p.id} />
                                {p.label}
                              </div>
                            )}
                          </For>
                        </div>
                      </Popover>
                    </div>

                    <PropLabel>Project</PropLabel>
                    <div class="flex items-center gap-2">
                      <PrefixBadge prefix={proj.prefix} size="sm" />
                      <span style={{ 'font-size': '12.5px' }}>{proj.name}</span>
                    </div>
                  </div>

                  <Section title="Description">
                    <Show
                      when={editingDesc()}
                      fallback={
                        <Show
                          when={t.description}
                          fallback={
                            <div
                              onClick={() => setEditingDesc(true)}
                              class="md-preview"
                              style={{
                                color: 'var(--ink-4)',
                                'font-style': 'italic',
                                cursor: 'text',
                                'min-height': '32px',
                                padding: '6px 8px',
                                margin: '0 -8px',
                                'border-radius': '4px',
                                'font-size': '13px',
                              }}
                            >
                              No description. Click to add.
                            </div>
                          }
                        >
                          <div
                            onClick={() => setEditingDesc(true)}
                            class="md-preview"
                            style={{
                              cursor: 'text',
                              padding: '6px 8px',
                              margin: '0 -8px',
                              'border-radius': '4px',
                              'font-size': '13px',
                              'line-height': 1.6,
                              color: 'var(--ink)',
                            }}
                            innerHTML={renderMarkdown(t.description!)}
                          />
                        </Show>
                      }
                    >
                      <div>
                        <MarkdownEditor
                          value={descDraft()}
                          onChange={setDescDraft}
                          placeholder="Add a description… markdown supported"
                          minHeight={180}
                          autofocus
                        />
                        <div
                          class="flex justify-end"
                          style={{ gap: '6px', 'margin-top': '8px' }}
                        >
                          <Button
                            size="sm"
                            variant="ghost"
                            onClick={() => {
                              setDescDraft(t.description ?? '')
                              setEditingDesc(false)
                            }}
                          >
                            Cancel
                          </Button>
                          <Button size="sm" variant="primary" onClick={saveDesc}>
                            Save
                          </Button>
                        </div>
                      </div>
                    </Show>
                  </Section>

                  <Section
                    title="Tags"
                    right={
                      <Popover
                        open={openPop() === 'tag'}
                        onOpenChange={(o) => setOpenPop(o ? 'tag' : null)}
                        trigger={
                          <button style={addBtn()}>
                            <Plus size={11} /> Add tag
                          </button>
                        }
                      >
                        <Combobox
                          items={(tags.data ?? []).filter(
                            (at) => !tagIds().includes(at.id),
                          )}
                          getKey={(i) => i.id}
                          getLabel={(i) => i.tag}
                          placeholder="Search tags…"
                          allowCreate
                          createLabel="Create tag"
                          emptyLabel="No tags. Type to create."
                          renderItem={(it) => <TagChip label={it.tag} size="sm" />}
                          onSelect={(it) => {
                            patch({ tag_ids: [...tagIds(), it.id] })
                            setOpenPop(null)
                          }}
                          onCreate={async (name) => {
                            const pid = projectId()
                            if (!pid) return
                            try {
                              const created = await createTag.mutateAsync({
                                project_id: pid,
                                tag: name,
                              })
                              patch({ tag_ids: [...tagIds(), created.id] })
                              toast.push(`Created tag "${name}"`, 'success')
                            } catch (err) {
                              toast.push(
                                err instanceof ApiError ? err.detail : 'Failed',
                                'error',
                              )
                            }
                            setOpenPop(null)
                          }}
                          autoFocus
                        />
                      </Popover>
                    }
                  >
                    <div class="flex flex-wrap" style={{ gap: '4px' }}>
                      <Show when={t.tags.length === 0}>
                        <span
                          style={{
                            color: 'var(--ink-4)',
                            'font-size': '12px',
                            'font-style': 'italic',
                          }}
                        >
                          None
                        </span>
                      </Show>
                      <For each={t.tags}>
                        {(tag) => (
                          <TagChip
                            label={tag.tag}
                            removable
                            onRemove={() =>
                              patch({
                                tag_ids: tagIds().filter((x) => x !== tag.id),
                              })
                            }
                          />
                        )}
                      </For>
                    </div>
                  </Section>

                  <Section
                    title="Blockers"
                    right={
                      <Popover
                        open={openPop() === 'block'}
                        onOpenChange={(o) => setOpenPop(o ? 'block' : null)}
                        trigger={
                          <button style={addBtn()}>
                            <Plus size={11} /> Add blocker
                          </button>
                        }
                      >
                        <Combobox
                          items={(projectTickets.data ?? []).filter(
                            (pt) =>
                              pt.id !== t.id && !blockerIds().includes(pt.id),
                          )}
                          getKey={(i) => i.id}
                          getLabel={(i) => i.title}
                          placeholder="Search tickets…"
                          emptyLabel="No tickets in this project."
                          renderItem={(it) => (
                            <div class="flex items-center gap-2">
                              <span
                                class="mono"
                                style={{
                                  'font-size': '10.5px',
                                  color: 'var(--ink-4)',
                                  width: '56px',
                                  'flex-shrink': 0,
                                }}
                              >
                                {proj.prefix}-{it.id}
                              </span>
                              <StatusGlyph status={it.status} size={11} />
                              <span class="truncate flex-1" style={{ 'font-size': '12.5px' }}>
                                {it.title}
                              </span>
                            </div>
                          )}
                          onSelect={(it) => {
                            patch({ blocker_ids: [...blockerIds(), it.id] })
                            setOpenPop(null)
                          }}
                          autoFocus
                        />
                      </Popover>
                    }
                  >
                    <Show
                      when={t.blockers.length > 0}
                      fallback={
                        <div
                          style={{
                            color: 'var(--ink-4)',
                            'font-size': '12px',
                            'font-style': 'italic',
                          }}
                        >
                          None
                        </div>
                      }
                    >
                      <div class="flex flex-col" style={{ gap: '4px' }}>
                        <For each={t.blockers}>
                          {(b) => {
                            const ref = (projectTickets.data ?? []).find(
                              (x) => x.id === b.id,
                            )
                            return (
                              <BlockerRow
                                ticketKey={`${proj.prefix}-${b.id}`}
                                title={b.title}
                                status={ref?.status ?? 'todo'}
                                onRemove={() =>
                                  patch({
                                    blocker_ids: blockerIds().filter((x) => x !== b.id),
                                  })
                                }
                              />
                            )
                          }}
                        </For>
                      </div>
                    </Show>
                  </Section>

                  <Show when={blocking().length > 0}>
                    <Section title="Blocking">
                      <div class="flex flex-col" style={{ gap: '4px' }}>
                        <For each={blocking()}>
                          {(b) => (
                            <BlockerRow
                              ticketKey={`${proj.prefix}-${b.id}`}
                              title={b.title}
                              status={b.status as Status}
                              reverse
                            />
                          )}
                        </For>
                      </div>
                    </Section>
                  </Show>

                  <div
                    class="flex items-center"
                    style={{
                      gap: '16px',
                      'padding-top': '16px',
                      'border-top': '1px solid var(--hairline-soft)',
                      'margin-top': '24px',
                      'font-size': '11.5px',
                      color: 'var(--ink-3)',
                    }}
                  >
                    <span>Created {relativeTime(t.created_at)} ago</span>
                    <span>Updated {relativeTime(t.updated_at)} ago</span>
                  </div>
                </div>

                <ConfirmDialog
                  open={confirmDelete()}
                  title="Delete ticket?"
                  body={
                    <>
                      This permanently deletes{' '}
                      <span class="mono" style={{ color: 'var(--ink)' }}>
                        {proj.prefix}-{t.id}
                      </span>{' '}
                      and removes it from any blocker lists.
                    </>
                  }
                  confirmLabel="Delete ticket"
                  danger
                  onConfirm={async () => {
                    try {
                      await deleteTicket.mutateAsync(t.id)
                      setConfirmDelete(false)
                      ui.setOpenTicketId(null)
                      toast.push('Ticket deleted', 'success')
                    } catch (err) {
                      toast.push(
                        err instanceof ApiError ? err.detail : 'Delete failed',
                        'error',
                      )
                    }
                  }}
                  onCancel={() => setConfirmDelete(false)}
                />
              </>
            )
          })()}
        </Show>
      </aside>
    </Portal>
  )
}

const PropLabel: Component<{ children: JSX.Element }> = (props) => (
  <span
    style={{
      'font-size': '11.5px',
      color: 'var(--ink-3)',
      'font-weight': 500,
      'text-transform': 'uppercase',
      'letter-spacing': '0.05em',
    }}
  >
    {props.children}
  </span>
)

const propBtn = () => ({
  display: 'inline-flex',
  'align-items': 'center',
  gap: '6px',
  padding: '3px 6px',
  margin: '-3px',
  'border-radius': '4px',
  transition: 'background var(--t-fast)',
})

const addBtn = () => ({
  display: 'inline-flex',
  'align-items': 'center',
  gap: '4px',
  'font-size': '11.5px',
  color: 'var(--ink-3)',
  padding: '2px 6px',
  'border-radius': '4px',
  border: '1px solid var(--hairline)',
  background: 'var(--surface)',
})

const menuItemStyle = () => ({
  padding: '5px 8px',
  'border-radius': '4px',
  'font-size': '12.5px',
})

const Section: Component<{
  title: string
  right?: JSX.Element
  children: JSX.Element
}> = (props) => (
  <div style={{ 'margin-top': '20px' }}>
    <div class="flex items-center" style={{ 'margin-bottom': '8px' }}>
      <span
        style={{
          'font-size': '11.5px',
          'font-weight': 600,
          color: 'var(--ink-3)',
          'text-transform': 'uppercase',
          'letter-spacing': '0.05em',
        }}
      >
        {props.title}
      </span>
      <div class="flex-1" />
      {props.right}
    </div>
    {props.children}
  </div>
)

const BlockerRow: Component<{
  ticketKey: string
  title: string
  status: Status
  onRemove?: () => void
  reverse?: boolean
}> = (props) => (
  <div
    class="flex items-center"
    style={{
      gap: '8px',
      padding: '6px 8px',
      margin: '0 -8px',
      'border-radius': '4px',
      'font-size': '12.5px',
    }}
  >
    <span
      class="mono"
      style={{
        'font-size': '10.5px',
        color: 'var(--ink-4)',
        width: '60px',
        'flex-shrink': 0,
      }}
    >
      {props.ticketKey}
    </span>
    <StatusGlyph status={props.status} size={11} />
    <span class="flex-1 truncate" style={{ color: 'var(--ink-2)' }}>
      {props.title}
    </span>
    <Show when={!props.reverse && props.onRemove}>
      <button
        onClick={props.onRemove}
        style={{ color: 'var(--ink-3)', padding: '2px' }}
      >
        <X size={11} />
      </button>
    </Show>
  </div>
)
