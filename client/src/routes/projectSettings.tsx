import { useNavigate, useParams } from '@solidjs/router'
import { createForm } from '@tanstack/solid-form'
import {
  ArrowLeft,
  Pencil,
  Plus,
  Settings as SettingsIcon,
  Trash2,
} from 'lucide-solid'
import { For, Show, createEffect, createSignal, type Component } from 'solid-js'
import { Button } from '~/components/ui/Button'
import { ConfirmDialog } from '~/components/ui/ConfirmDialog'
import { ErrorBanner } from '~/components/ui/ErrorBanner'
import { FormField, Input, Textarea } from '~/components/ui/FormField'
import { PrefixBadge } from '~/components/ui/PrefixBadge'
import { TagChip } from '~/components/ui/TagChip'
import {
  useDeleteProject,
  useProject,
  useUpdateProject,
} from '~/hooks/useProjects'
import {
  useCreateProjectTag,
  useDeleteProjectTag,
  useProjectTags,
  useUpdateProjectTag,
} from '~/hooks/useProjectTags'
import { useTickets } from '~/hooks/useTickets'
import { firstFieldError } from '~/lib/formError'
import {
  projectDescriptionSchema,
  projectFormSchema,
  projectNameSchema,
  projectPrefixSchema,
  tagFormSchema,
  tagNameSchema,
} from '~/lib/schemas'
import { ApiError } from '~/services'
import { useToast } from '~/store/toast'
import type { Project, ProjectTag } from '~/types/api'

type Tab = 'general' | 'tags' | 'danger'

const ProjectSettingsPage: Component = () => {
  const params = useParams()
  const navigate = useNavigate()
  const projectId = () => Number(params.id)
  const project = useProject(projectId)
  const [tab, setTab] = createSignal<Tab>('general')

  return (
    <Show
      when={project.data}
      fallback={
        <div style={{ padding: '40px', color: 'var(--ink-3)' }}>
          {project.isLoading ? 'Loading…' : 'Project not found.'}
        </div>
      }
    >
      {(proj) => (
        <div class="flex flex-col h-full overflow-hidden">
          <div
            class="flex items-center"
            style={{ padding: '20px 24px 12px', gap: '12px' }}
          >
            <span
              class="inline-flex items-center justify-center"
              style={{ color: 'var(--ink-3)', 'flex-shrink': 0 }}
              title="Project settings"
            >
              <SettingsIcon size={18} />
            </span>
            <PrefixBadge prefix={proj().prefix} size="md" />
            <div
              class="truncate"
              style={{
                'font-size': '18px',
                'font-weight': 600,
                'letter-spacing': '-0.01em',
                flex: 1,
                'min-width': 0,
              }}
            >
              {proj().name}
            </div>
            <button
              onClick={() => navigate(`/projects/${projectId()}`)}
              class="inline-flex items-center"
              style={{
                gap: '4px',
                color: 'var(--ink-3)',
                'font-size': '12px',
                'font-weight': 500,
                padding: '4px 8px',
                'border-radius': '4px',
                'flex-shrink': 0,
              }}
              title="Back to board"
            >
              <ArrowLeft size={12} />
              Back to board
            </button>
          </div>
          <div
            class="flex"
            style={{
              padding: '12px 24px 0',
              'border-bottom': '1px solid var(--hairline)',
            }}
          >
            <For
              each={
                [
                  ['general', 'General'],
                  ['tags', 'Tags'],
                  ['danger', 'Danger zone'],
                ] as [Tab, string][]
              }
            >
              {([id, label]) => (
                <button
                  onClick={() => setTab(id)}
                  style={{
                    padding: '8px 14px',
                    'font-size': '12.5px',
                    'font-weight': 500,
                    color: tab() === id ? 'var(--ink)' : 'var(--ink-3)',
                    'border-bottom': '2px solid',
                    'border-color': tab() === id ? 'var(--accent)' : 'transparent',
                    'margin-bottom': '-1px',
                  }}
                >
                  {label}
                </button>
              )}
            </For>
          </div>
          <div style={{ flex: 1, 'overflow-y': 'auto', padding: '24px 24px 48px' }}>
            <div style={{ 'max-width': '560px' }}>
              <Show when={tab() === 'general'}>
                <SettingsGeneral project={proj()} />
              </Show>
              <Show when={tab() === 'tags'}>
                <SettingsTags project={proj()} />
              </Show>
              <Show when={tab() === 'danger'}>
                <SettingsDanger project={proj()} />
              </Show>
            </div>
          </div>
        </div>
      )}
    </Show>
  )
}

const SettingsGeneral: Component<{ project: Project }> = (props) => {
  const update = useUpdateProject()
  const toast = useToast()
  const [submitError, setSubmitError] = createSignal<string | null>(null)

  const initial = () => ({
    name: props.project.name,
    prefix: props.project.prefix,
    description: props.project.description ?? '',
  })

  const form = createForm(() => ({
    defaultValues: initial(),
    validators: { onSubmit: projectFormSchema },
    onSubmit: async ({ value }) => {
      setSubmitError(null)
      try {
        await update.mutateAsync({
          id: props.project.id,
          data: {
            name: value.name.trim(),
            prefix: value.prefix,
            description: value.description.trim() || null,
          },
        })
        toast.push('Saved', 'success')
        form.reset({
          name: value.name.trim(),
          prefix: value.prefix,
          description: value.description.trim(),
        })
      } catch (err) {
        setSubmitError(
          err instanceof ApiError ? err.detail : (err as Error).message,
        )
      }
    },
  }))

  // If the project changes (or is refetched), reset to fresh defaults.
  createEffect(() => {
    void props.project.id
    void props.project.updated_at
    form.reset(initial())
    setSubmitError(null)
  })

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault()
        e.stopPropagation()
        void form.handleSubmit()
      }}
    >
      <Show when={submitError()}>
        <div style={{ 'margin-bottom': '12px' }}>
          <ErrorBanner
            message={submitError()!}
            onDismiss={() => setSubmitError(null)}
          />
        </div>
      </Show>

      <form.Field
        name="name"
        validators={{ onChange: projectNameSchema }}
        children={(field) => (
          <FormField
            label="Name"
            error={firstFieldError(field().state.meta.errors)}
          >
            <Input
              name={field().name}
              value={field().state.value}
              onInput={(e) => field().handleChange(e.currentTarget.value)}
              onBlur={field().handleBlur}
              class="trk-input"
            />
          </FormField>
        )}
      />

      <form.Field
        name="prefix"
        validators={{ onChange: projectPrefixSchema }}
        children={(field) => (
          <FormField
            label="Prefix"
            hint="2–6 uppercase letters. Globally unique. Changing this updates ticket IDs across the whole project."
            error={firstFieldError(field().state.meta.errors)}
          >
            <Input
              name={field().name}
              value={field().state.value}
              onInput={(e) =>
                field().handleChange(
                  e.currentTarget.value.toUpperCase().slice(0, 6),
                )
              }
              onBlur={field().handleBlur}
              class="trk-input mono"
              style={{ width: '120px', 'letter-spacing': '0.08em' }}
            />
          </FormField>
        )}
      />

      <form.Field
        name="description"
        validators={{ onChange: projectDescriptionSchema }}
        children={(field) => (
          <FormField
            label="Description"
            optional
            error={firstFieldError(field().state.meta.errors)}
          >
            <Textarea
              name={field().name}
              value={field().state.value}
              onInput={(e) => field().handleChange(e.currentTarget.value)}
              onBlur={field().handleBlur}
              rows={3}
              class="trk-input"
              style={{ resize: 'vertical' }}
            />
          </FormField>
        )}
      />

      <form.Subscribe
        selector={(s) => ({
          canSubmit: s.canSubmit,
          isSubmitting: s.isSubmitting,
          isDirty: s.isDirty,
        })}
        children={(state) => (
          <div
            class="flex items-center"
            style={{ gap: '8px', 'margin-top': '8px' }}
          >
            <Button
              type="submit"
              variant="primary"
              disabled={
                !state().isDirty ||
                !state().canSubmit ||
                state().isSubmitting
              }
            >
              {state().isSubmitting ? 'Saving…' : 'Save changes'}
            </Button>
            <Show when={state().isDirty}>
              <Button
                variant="ghost"
                onClick={() => {
                  form.reset(initial())
                  setSubmitError(null)
                }}
              >
                Discard
              </Button>
            </Show>
          </div>
        )}
      />
    </form>
  )
}

const SettingsTags: Component<{ project: Project }> = (props) => {
  const tags = useProjectTags(() => props.project.id)
  const tickets = useTickets(() => ({ project_id: props.project.id }))
  const create = useCreateProjectTag()
  const update = useUpdateProjectTag()
  const remove = useDeleteProjectTag()
  const toast = useToast()

  const [editing, setEditing] = createSignal<number | null>(null)
  const [editVal, setEditVal] = createSignal('')
  const [confirmDel, setConfirmDel] = createSignal<ProjectTag | null>(null)

  const usage = (tagId: number) =>
    (tickets.data ?? []).filter((t) => t.tags.some((x) => x.id === tagId))
      .length

  const newTagForm = createForm(() => ({
    defaultValues: { tag: '' },
    validators: { onSubmit: tagFormSchema },
    onSubmit: async ({ value }) => {
      const trimmed = value.tag.trim()
      if ((tags.data ?? []).some((t) => t.tag === trimmed)) {
        toast.push('Tag already exists', 'error')
        return
      }
      try {
        await create.mutateAsync({
          project_id: props.project.id,
          tag: trimmed,
        })
        newTagForm.reset()
        toast.push('Tag created', 'success')
      } catch (err) {
        toast.push(
          err instanceof ApiError ? err.detail : 'Failed to create tag',
          'error',
        )
      }
    },
  }))

  const submitEdit = async (id: number) => {
    try {
      await update.mutateAsync({ id, data: { tag: editVal().trim() } })
      setEditing(null)
      toast.push('Saved', 'success')
    } catch (err) {
      toast.push(
        err instanceof ApiError ? err.detail : 'Failed to save',
        'error',
      )
    }
  }

  return (
    <div>
      <div
        style={{
          color: 'var(--ink-3)',
          'font-size': '12.5px',
          'margin-bottom': '12px',
          'line-height': 1.5,
        }}
      >
        Tags are scoped to{' '}
        <span style={{ color: 'var(--ink)', 'font-weight': 500 }}>
          {props.project.name}
        </span>
        . The same word in another project is a separate tag.
      </div>
      <form
        onSubmit={(e) => {
          e.preventDefault()
          e.stopPropagation()
          void newTagForm.handleSubmit()
        }}
        style={{ 'margin-bottom': '16px' }}
      >
        <newTagForm.Field
          name="tag"
          validators={{ onChange: tagNameSchema }}
          children={(field) => (
            <div>
              <div class="flex items-center gap-2">
                <input
                  name={field().name}
                  value={field().state.value}
                  onInput={(e) => field().handleChange(e.currentTarget.value)}
                  onBlur={field().handleBlur}
                  placeholder="New tag…"
                  class="trk-input mono"
                  style={{ flex: 1 }}
                />
                <newTagForm.Subscribe
                  selector={(s) => ({
                    canSubmit: s.canSubmit,
                    isSubmitting: s.isSubmitting,
                  })}
                  children={(state) => (
                    <Button
                      type="submit"
                      variant="secondary"
                      icon={<Plus size={13} />}
                      disabled={!state().canSubmit || state().isSubmitting}
                    >
                      Add
                    </Button>
                  )}
                />
              </div>
              <Show when={firstFieldError(field().state.meta.errors)}>
                {(msg) => (
                  <div
                    style={{
                      color: 'oklch(55% 0.18 25)',
                      'font-size': '11px',
                      'margin-top': '4px',
                    }}
                  >
                    {msg()}
                  </div>
                )}
              </Show>
            </div>
          )}
        />
      </form>

      <div
        style={{
          border: '1px solid var(--hairline)',
          'border-radius': '6px',
          overflow: 'hidden',
        }}
      >
        <Show when={(tags.data ?? []).length === 0}>
          <div
            style={{
              padding: '20px',
              'font-size': '12.5px',
              'text-align': 'center',
              color: 'var(--ink-3)',
            }}
          >
            No tags yet.
          </div>
        </Show>
        <For each={tags.data}>
          {(t) => (
            <div
              class="flex items-center"
              style={{
                gap: '8px',
                padding: '8px 12px',
                'border-bottom': '1px solid var(--hairline-soft)',
              }}
            >
              <Show
                when={editing() === t.id}
                fallback={
                  <>
                    <TagChip label={t.tag} />
                    <span style={{ color: 'var(--ink-4)', 'font-size': '11px' }}>
                      {usage(t.id)} ticket{usage(t.id) !== 1 ? 's' : ''}
                    </span>
                    <div class="flex-1" />
                    <button
                      onClick={() => {
                        setEditing(t.id)
                        setEditVal(t.tag)
                      }}
                      style={iconBtn()}
                    >
                      <Pencil size={12} />
                    </button>
                    <button
                      onClick={() => setConfirmDel(t)}
                      style={iconBtn(true)}
                    >
                      <Trash2 size={12} />
                    </button>
                  </>
                }
              >
                <input
                  value={editVal()}
                  onInput={(e) => setEditVal(e.currentTarget.value)}
                  autofocus
                  class="trk-input mono"
                  style={{ flex: 1, height: '26px' }}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') submitEdit(t.id)
                    if (e.key === 'Escape') setEditing(null)
                  }}
                />
                <Button
                  size="sm"
                  variant="primary"
                  onClick={() => submitEdit(t.id)}
                >
                  Save
                </Button>
                <Button size="sm" variant="ghost" onClick={() => setEditing(null)}>
                  Cancel
                </Button>
              </Show>
            </div>
          )}
        </For>
      </div>

      <ConfirmDialog
        open={!!confirmDel()}
        title={`Delete tag "${confirmDel()?.tag}"?`}
        body={
          confirmDel()
            ? `Removes this tag from ${usage(confirmDel()!.id)} ticket${
                usage(confirmDel()!.id) !== 1 ? 's' : ''
              }. The tickets stay; the tag is unlinked.`
            : ''
        }
        confirmLabel="Delete tag"
        danger
        onConfirm={async () => {
          const t = confirmDel()
          if (!t) return
          try {
            await remove.mutateAsync(t.id)
            setConfirmDel(null)
            toast.push('Tag deleted', 'success')
          } catch (err) {
            toast.push(
              err instanceof ApiError ? err.detail : 'Delete failed',
              'error',
            )
          }
        }}
        onCancel={() => setConfirmDel(null)}
      />
    </div>
  )
}

const SettingsDanger: Component<{ project: Project }> = (props) => {
  const remove = useDeleteProject()
  const navigate = useNavigate()
  const toast = useToast()
  const [confirm, setConfirm] = createSignal(false)

  return (
    <div>
      <div
        style={{
          border: '1px solid oklch(85% 0.08 25)',
          'border-radius': '8px',
          padding: '16px',
          background: 'oklch(98% 0.01 25)',
        }}
      >
        <div class="flex items-center" style={{ gap: '12px' }}>
          <div class="flex-1 min-w-0">
            <div style={{ 'font-size': '13.5px', 'font-weight': 600, 'margin-bottom': '2px' }}>
              Delete this project
            </div>
            <div style={{ color: 'var(--ink-3)', 'font-size': '12.5px', 'line-height': 1.5 }}>
              Soft-deletes the project and all its tickets and tags. They
              disappear from lists; there is no trash view in v1.
            </div>
          </div>
          <Button variant="danger" onClick={() => setConfirm(true)}>
            Delete project
          </Button>
        </div>
      </div>
      <ConfirmDialog
        open={confirm()}
        title="Delete project?"
        body={
          <>
            Type the prefix to confirm. This will soft-delete the project, its
            tickets, and its tags.
          </>
        }
        requireMatch={props.project.prefix}
        confirmLabel="Delete project"
        danger
        onConfirm={async () => {
          try {
            await remove.mutateAsync(props.project.id)
            setConfirm(false)
            toast.push('Project deleted', 'success')
            navigate('/')
          } catch (err) {
            toast.push(
              err instanceof ApiError ? err.detail : 'Delete failed',
              'error',
            )
          }
        }}
        onCancel={() => setConfirm(false)}
      />
    </div>
  )
}

const iconBtn = (danger = false) => ({
  padding: '4px',
  'border-radius': '4px',
  color: danger ? 'oklch(55% 0.18 25)' : 'var(--ink-3)',
  transition: 'background var(--t-fast)',
})

export default ProjectSettingsPage
