import { createForm } from '@tanstack/solid-form'
import { ChevronDown, CircleSlash, Plus, Tag, X } from 'lucide-solid'
import {
  For,
  Show,
  createEffect,
  createSignal,
  type Component,
} from 'solid-js'
import { Button } from '~/components/ui/Button'
import { Combobox } from '~/components/ui/Combobox'
import { ErrorBanner } from '~/components/ui/ErrorBanner'
import { MarkdownEditor } from '~/components/ui/MarkdownEditor'
import { Modal } from '~/components/ui/Modal'
import { Popover } from '~/components/ui/Popover'
import { PrefixBadge } from '~/components/ui/PrefixBadge'
import { PriorityBars } from '~/components/ui/PriorityBadge'
import { StatusGlyph } from '~/components/ui/StatusGlyph'
import { TagChip } from '~/components/ui/TagChip'
import { useProjects } from '~/hooks/useProjects'
import { useCreateProjectTag, useProjectTags } from '~/hooks/useProjectTags'
import { useCreateTicket, useTickets } from '~/hooks/useTickets'
import { firstFieldError } from '~/lib/formError'
import {
  ticketDescriptionSchema,
  ticketFormSchema,
  ticketTitleSchema,
} from '~/lib/schemas'
import { ApiError } from '~/services'
import { useToast } from '~/store/toast'
import { useUiState } from '~/store/uiState'
import {
  PRIORITIES,
  STATUSES,
  type Priority,
  type Status,
} from '~/types/api'

type FormValues = {
  title: string
  description: string
  status: Status
  priority: Priority
  tag_ids: number[]
  blocker_ids: number[]
}

const DEFAULTS = (initialStatus: Status): FormValues => ({
  title: '',
  description: '',
  status: initialStatus,
  priority: 'medium',
  tag_ids: [],
  blocker_ids: [],
})

export const CreateTicketModal: Component = () => {
  const ui = useUiState()
  return (
    <Show when={ui.newTicket()} keyed>
      {(ctx) => (
        <Inner
          projectId={ctx.projectId}
          initialStatus={(ctx.status as Status) || 'todo'}
        />
      )}
    </Show>
  )
}

const Inner: Component<{
  projectId: number
  initialStatus: Status
}> = (props) => {
  const ui = useUiState()
  const toast = useToast()
  const projects = useProjects()
  const createTicket = useCreateTicket()
  const createTag = useCreateProjectTag()

  const project = () => projects.data?.find((p) => p.id === props.projectId)
  const tags = useProjectTags(() => props.projectId)
  const projectTickets = useTickets(() => ({ project_id: props.projectId }))

  const [submitError, setSubmitError] = createSignal<string | null>(null)
  const [openPop, setOpenPop] = createSignal<null | 's' | 'p' | 't' | 'b'>(null)

  const form = createForm(() => ({
    defaultValues: DEFAULTS(props.initialStatus) as FormValues,
    validators: { onSubmit: ticketFormSchema },
    onSubmit: async ({ value }) => {
      setSubmitError(null)
      try {
        const t = await createTicket.mutateAsync({
          project_id: props.projectId,
          title: value.title.trim(),
          description: value.description.trim() || null,
          status: value.status,
          priority: value.priority,
          tag_ids: value.tag_ids,
          blocker_ids: value.blocker_ids,
        })
        toast.push('Ticket created', 'success')
        ui.setNewTicket(null)
        ui.setOpenTicketId(t.id)
      } catch (err) {
        setSubmitError(
          err instanceof ApiError ? err.detail : (err as Error).message,
        )
      }
    },
  }))

  // Reset whenever the open context changes (different project / column).
  createEffect(() => {
    void props.projectId
    void props.initialStatus
    form.reset(DEFAULTS(props.initialStatus))
    setSubmitError(null)
  })

  const close = () => {
    ui.setNewTicket(null)
    setSubmitError(null)
  }

  // Submit on ⌘/Ctrl + Enter from anywhere inside the form.
  const onFormKeyDown = (e: KeyboardEvent) => {
    if ((e.metaKey || e.ctrlKey) && e.key === 'Enter') {
      e.preventDefault()
      void form.handleSubmit()
    }
  }

  return (
    <Modal open onClose={close} width={760}>
      <Show when={project()}>
        {(proj) => (
          <form
            onSubmit={(e) => {
              e.preventDefault()
              e.stopPropagation()
              void form.handleSubmit()
            }}
            onKeyDown={onFormKeyDown}
          >
            {/* Header */}
            <div
              class="flex items-center"
              style={{
                padding: '14px 20px',
                'border-bottom': '1px solid var(--hairline-soft)',
                gap: '8px',
              }}
            >
              <PrefixBadge prefix={proj().prefix} size="sm" />
              <span style={{ 'font-size': '13.5px', 'font-weight': 600 }}>
                New ticket
              </span>
              <span style={{ color: 'var(--ink-3)', 'font-size': '12px' }}>
                · {proj().name}
              </span>
              <div class="flex-1" />
              <button
                type="button"
                onClick={close}
                aria-label="Close"
                class="inline-flex items-center justify-center"
                style={{
                  width: '24px',
                  height: '24px',
                  color: 'var(--ink-3)',
                  'border-radius': '4px',
                }}
              >
                <X size={13} />
              </button>
            </div>

            {/* Body */}
            <div style={{ padding: '20px 24px 24px' }}>
              <Show when={submitError()}>
                <div style={{ 'margin-bottom': '12px' }}>
                  <ErrorBanner
                    message={submitError()!}
                    onDismiss={() => setSubmitError(null)}
                  />
                </div>
              </Show>

              {/* Title (large, borderless) */}
              <form.Field
                name="title"
                validators={{ onChange: ticketTitleSchema }}
                children={(field) => (
                  <div style={{ 'margin-bottom': '14px' }}>
                    <input
                      name={field().name}
                      autofocus
                      value={field().state.value}
                      onInput={(e) => field().handleChange(e.currentTarget.value)}
                      onBlur={field().handleBlur}
                      placeholder="What needs to be done?"
                      style={{
                        width: '100%',
                        'font-size': '22px',
                        'font-weight': 600,
                        'line-height': 1.3,
                        padding: '6px 0 12px',
                        border: 'none',
                        outline: 'none',
                        background: 'transparent',
                        color: 'var(--ink)',
                      }}
                    />
                    <Show when={firstFieldError(field().state.meta.errors)}>
                      {(msg) => (
                        <div
                          style={{
                            color: 'oklch(55% 0.18 25)',
                            'font-size': '11px',
                          }}
                        >
                          {msg()}
                        </div>
                      )}
                    </Show>
                  </div>
                )}
              />

              {/* Markdown description */}
              <form.Field
                name="description"
                validators={{ onChange: ticketDescriptionSchema }}
                children={(field) => (
                  <div style={{ 'margin-bottom': '18px' }}>
                    <MarkdownEditor
                      value={field().state.value}
                      onChange={(v) => field().handleChange(v)}
                      onBlur={field().handleBlur}
                      placeholder="Describe the problem, steps to reproduce, acceptance criteria…"
                      minHeight={220}
                    />
                    <Show when={firstFieldError(field().state.meta.errors)}>
                      {(msg) => (
                        <div
                          style={{
                            color: 'oklch(55% 0.18 25)',
                            'font-size': '11px',
                            'margin-top': '6px',
                          }}
                        >
                          {msg()}
                        </div>
                      )}
                    </Show>
                  </div>
                )}
              />

              {/* Inline metadata chips */}
              <div
                class="flex flex-wrap items-center"
                style={{
                  gap: '6px',
                  'border-top': '1px solid var(--hairline-soft)',
                  'padding-top': '14px',
                }}
              >
                <form.Field
                  name="status"
                  children={(field) => (
                    <Popover
                      open={openPop() === 's'}
                      onOpenChange={(o) => setOpenPop(o ? 's' : null)}
                      trigger={
                        <button type="button" style={chipBtn()}>
                          <StatusGlyph status={field().state.value} size={11} />
                          {STATUSES.find((s) => s.id === field().state.value)!.label}
                          <ChevronDown size={10} />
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
                                field().handleChange(s.id)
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
                  )}
                />

                <form.Field
                  name="priority"
                  children={(field) => (
                    <Popover
                      open={openPop() === 'p'}
                      onOpenChange={(o) => setOpenPop(o ? 'p' : null)}
                      trigger={
                        <button type="button" style={chipBtn()}>
                          <PriorityBars priority={field().state.value} />
                          {PRIORITIES.find((p) => p.id === field().state.value)!.label}
                          <ChevronDown size={10} />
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
                                field().handleChange(p.id)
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
                  )}
                />

                <form.Field
                  name="tag_ids"
                  children={(field) => (
                    <Popover
                      open={openPop() === 't'}
                      onOpenChange={(o) => setOpenPop(o ? 't' : null)}
                      trigger={
                        <button type="button" style={chipBtn()}>
                          <Tag size={11} />
                          {field().state.value.length === 0
                            ? 'Tags'
                            : `${field().state.value.length} tag${field().state.value.length > 1 ? 's' : ''}`}
                          <ChevronDown size={10} />
                        </button>
                      }
                    >
                      <Combobox
                        items={(tags.data ?? []).filter(
                          (t) => !field().state.value.includes(t.id),
                        )}
                        getKey={(t) => t.id}
                        getLabel={(t) => t.tag}
                        placeholder="Search tags…"
                        allowCreate
                        createLabel="Create tag"
                        renderItem={(t) => <TagChip label={t.tag} size="sm" />}
                        onSelect={(t) =>
                          field().handleChange([...field().state.value, t.id])
                        }
                        onCreate={async (name) => {
                          try {
                            const created = await createTag.mutateAsync({
                              project_id: props.projectId,
                              tag: name,
                            })
                            field().handleChange([
                              ...field().state.value,
                              created.id,
                            ])
                          } catch (err) {
                            toast.push(
                              err instanceof ApiError
                                ? err.detail
                                : 'Failed to create tag',
                              'error',
                            )
                          }
                        }}
                        autoFocus
                      />
                    </Popover>
                  )}
                />

                <form.Field
                  name="blocker_ids"
                  children={(field) => (
                    <Popover
                      open={openPop() === 'b'}
                      onOpenChange={(o) => setOpenPop(o ? 'b' : null)}
                      trigger={
                        <button type="button" style={chipBtn()}>
                          <CircleSlash size={11} />
                          {field().state.value.length === 0
                            ? 'Blockers'
                            : `${field().state.value.length} blocker${field().state.value.length > 1 ? 's' : ''}`}
                          <ChevronDown size={10} />
                        </button>
                      }
                    >
                      <Combobox
                        items={(projectTickets.data ?? []).filter(
                          (t) => !field().state.value.includes(t.id),
                        )}
                        getKey={(t) => t.id}
                        getLabel={(t) => t.title}
                        placeholder="Search tickets…"
                        renderItem={(t) => (
                          <div class="flex items-center gap-2">
                            <span
                              class="mono"
                              style={{
                                'font-size': '10.5px',
                                color: 'var(--ink-4)',
                                width: '56px',
                              }}
                            >
                              {proj().prefix}-{t.id}
                            </span>
                            <StatusGlyph status={t.status} size={11} />
                            <span class="truncate flex-1">{t.title}</span>
                          </div>
                        )}
                        onSelect={(t) =>
                          field().handleChange([...field().state.value, t.id])
                        }
                        autoFocus
                      />
                    </Popover>
                  )}
                />
              </div>

              {/* Selected tag/blocker chips */}
              <form.Subscribe
                selector={(s) => ({
                  tagIds: s.values.tag_ids,
                  blockerIds: s.values.blocker_ids,
                })}
                children={(snap) => (
                  <Show
                    when={
                      snap().tagIds.length > 0 || snap().blockerIds.length > 0
                    }
                  >
                    <div
                      class="flex flex-wrap"
                      style={{
                        gap: '4px',
                        'margin-top': '10px',
                      }}
                    >
                      <For each={snap().tagIds}>
                        {(id) => {
                          const tag = (tags.data ?? []).find((t) => t.id === id)
                          return (
                            <Show when={tag}>
                              <TagChip
                                label={tag!.tag}
                                removable
                                onRemove={() =>
                                  form.setFieldValue(
                                    'tag_ids',
                                    snap().tagIds.filter((x) => x !== id),
                                  )
                                }
                              />
                            </Show>
                          )
                        }}
                      </For>
                      <For each={snap().blockerIds}>
                        {(id) => {
                          const b = (projectTickets.data ?? []).find(
                            (t) => t.id === id,
                          )
                          return (
                            <Show when={b}>
                              <span
                                class="flex items-center"
                                style={{
                                  gap: '4px',
                                  padding: '2px 8px',
                                  background: 'var(--surface-2)',
                                  border: '1px solid var(--hairline)',
                                  'border-radius': '4px',
                                  'font-size': '11px',
                                }}
                              >
                                <CircleSlash size={10} />
                                <span
                                  class="mono"
                                  style={{ color: 'var(--ink-3)' }}
                                >
                                  {proj().prefix}-{b!.id}
                                </span>
                                <button
                                  type="button"
                                  onClick={() =>
                                    form.setFieldValue(
                                      'blocker_ids',
                                      snap().blockerIds.filter((x) => x !== id),
                                    )
                                  }
                                  style={{ color: 'var(--ink-3)' }}
                                >
                                  <X size={10} />
                                </button>
                              </span>
                            </Show>
                          )
                        }}
                      </For>
                    </div>
                  </Show>
                )}
              />
            </div>

            {/* Footer */}
            <div
              class="flex items-center"
              style={{
                padding: '12px 20px',
                'border-top': '1px solid var(--hairline-soft)',
                gap: '8px',
              }}
            >
              <span style={{ color: 'var(--ink-4)', 'font-size': '11.5px' }}>
                <span class="kbd">⌘</span> <span class="kbd">↵</span> to create
              </span>
              <div class="flex-1" />
              <Button variant="secondary" onClick={close}>
                Cancel
              </Button>
              <form.Subscribe
                selector={(s) => ({
                  canSubmit: s.canSubmit,
                  isSubmitting: s.isSubmitting,
                })}
                children={(state) => (
                  <Button
                    variant="primary"
                    type="submit"
                    icon={<Plus size={13} />}
                    disabled={!state().canSubmit || state().isSubmitting}
                  >
                    {state().isSubmitting ? 'Creating…' : 'Create ticket'}
                  </Button>
                )}
              />
            </div>
          </form>
        )}
      </Show>
    </Modal>
  )
}

const chipBtn = () => ({
  display: 'inline-flex',
  'align-items': 'center',
  gap: '5px',
  height: '26px',
  padding: '0 8px',
  border: '1px solid var(--hairline)',
  'border-radius': '4px',
  background: 'var(--surface)',
  color: 'var(--ink-2)',
  'font-size': '12px',
  'font-weight': 500,
})

const menuItemStyle = () => ({
  padding: '5px 8px',
  'border-radius': '4px',
  'font-size': '12.5px',
  transition: 'background var(--t-fast)',
})
