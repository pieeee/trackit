import { useNavigate } from '@solidjs/router'
import { createForm } from '@tanstack/solid-form'
import { FolderKanban, Plus } from 'lucide-solid'
import { For, Show, createSignal, type Component } from 'solid-js'
import { Button } from '~/components/ui/Button'
import { EmptyState } from '~/components/ui/EmptyState'
import { ErrorBanner } from '~/components/ui/ErrorBanner'
import { FormField, Input, Textarea } from '~/components/ui/FormField'
import { Modal } from '~/components/ui/Modal'
import { PrefixBadge } from '~/components/ui/PrefixBadge'
import { useCreateProject, useProjects } from '~/hooks/useProjects'
import { useTickets } from '~/hooks/useTickets'
import { firstFieldError } from '~/lib/formError'
import {
  projectDescriptionSchema,
  projectFormSchema,
  projectNameSchema,
  projectPrefixSchema,
} from '~/lib/schemas'
import { ApiError } from '~/services'
import { useToast } from '~/store/toast'
import type { Project } from '~/types/api'
import { relativeTime } from '~/utils/time'

const ProjectsPage: Component = () => {
  const projects = useProjects()
  const tickets = useTickets(() => ({}))
  const create = useCreateProject()
  const toast = useToast()
  const navigate = useNavigate()

  const [creating, setCreating] = createSignal(false)
  const [submitError, setSubmitError] = createSignal<string | null>(null)

  const form = createForm(() => ({
    defaultValues: { name: '', prefix: '', description: '' },
    validators: { onSubmit: projectFormSchema },
    onSubmit: async ({ value }) => {
      setSubmitError(null)
      try {
        const p = await create.mutateAsync({
          name: value.name.trim(),
          prefix: value.prefix,
          description: value.description.trim() || null,
        })
        toast.push('Project created', 'success')
        setCreating(false)
        form.reset()
        navigate(`/projects/${p.id}`)
      } catch (err) {
        setSubmitError(
          err instanceof ApiError ? err.detail : (err as Error).message,
        )
      }
    },
  }))

  

  const closeModal = () => {
    setCreating(false)
    setSubmitError(null)
    form.reset()
  }

  return (
    <div class="flex flex-col h-full overflow-auto">
      <div
        class="flex items-end justify-between"
        style={{ padding: '32px 40px 16px' }}
      >
        <div>
          <div
            style={{
              'font-size': '22px',
              'font-weight': 600,
              'letter-spacing': '-0.01em',
            }}
          >
            Projects
          </div>
          <div
            style={{ color: 'var(--ink-3)', 'font-size': '13px', 'margin-top': '2px' }}
          >
            {(projects.data ?? []).length}{' '}
            {(projects.data ?? []).length === 1 ? 'workspace' : 'workspaces'}
          </div>
        </div>
        <Button
          variant="primary"
          icon={<Plus size={13} />}
          onClick={() => setCreating(true)}
        >
          New project
        </Button>
      </div>

      <Show
        when={(projects.data ?? []).length > 0}
        fallback={
          <Show when={!projects.isLoading}>
            <div style={{ padding: '64px 40px' }}>
              <EmptyState
                glyph={<FolderKanban size={20} stroke-width={1.4} />}
                title="Create your first project"
                body="Projects are workspaces. Each has its own tickets, tags, and a unique prefix that shows up on ticket IDs (TRK-142)."
                actionLabel="New project"
                onAction={() => setCreating(true)}
              />
            </div>
          </Show>
        }
      >
        <div style={{ padding: '16px 40px 40px' }}>
          <div
            style={{
              display: 'grid',
              'grid-template-columns':
                'repeat(auto-fill, minmax(280px, 1fr))',
              gap: '12px',
            }}
          >
            <For each={projects.data}>
              {(p) => (
                <ProjectCard
                  project={p}
                  ticketCount={
                    (tickets.data ?? []).filter((t) => t.project_id === p.id)
                      .length
                  }
                  openCount={
                    (tickets.data ?? []).filter(
                      (t) => t.project_id === p.id && t.status !== 'done',
                    ).length
                  }
                  onOpen={() => navigate(`/projects/${p.id}`)}
                />
              )}
            </For>
            <button
              onClick={() => setCreating(true)}
              class="flex flex-col items-center justify-center"
              style={{
                border: '1px dashed var(--hairline-strong)',
                'border-radius': '8px',
                padding: '20px 16px',
                'min-height': '132px',
                background: 'transparent',
                color: 'var(--ink-3)',
                gap: '6px',
                transition: 'border-color var(--t-fast), color var(--t-fast)',
              }}
            >
              <Plus size={18} />
              <span style={{ 'font-size': '12.5px', 'font-weight': 500 }}>
                New project
              </span>
            </button>
          </div>
        </div>
      </Show>

      <Modal open={creating()} onClose={closeModal} width={440}>
        <form
          onSubmit={(e) => {
            e.preventDefault()
            e.stopPropagation()
            void form.handleSubmit()
          }}
          style={{ padding: '24px' }}
        >
          <div
            style={{ 'font-size': '16px', 'font-weight': 600, 'margin-bottom': '4px' }}
          >
            New project
          </div>
          <div
            style={{
              color: 'var(--ink-3)',
              'font-size': '12.5px',
              'margin-bottom': '16px',
            }}
          >
            A workspace for related tickets.
          </div>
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
                  autofocus
                  value={field().state.value}
                  onInput={(e) => field().handleChange(e.currentTarget.value)}
                  onBlur={field().handleBlur}
                  placeholder="Marketing Site"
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
                hint="2–6 uppercase letters. Used in ticket IDs (e.g. TRK-142). Globally unique."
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
                  placeholder="TRK"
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
                  rows={2}
                  class="trk-input"
                  style={{ resize: 'vertical' }}
                />
              </FormField>
            )}
          />

          <div class="flex justify-end" style={{ gap: '8px', 'margin-top': '4px' }}>
            <Button variant="secondary" onClick={closeModal}>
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
                  disabled={!state().canSubmit || state().isSubmitting}
                >
                  {state().isSubmitting ? 'Creating…' : 'Create project'}
                </Button>
              )}
            />
          </div>
        </form>
      </Modal>
    </div>
  )
}

const ProjectCard: Component<{
  project: Project
  ticketCount: number
  openCount: number
  onOpen: () => void
}> = (props) => (
  <div
    onClick={props.onOpen}
    class="flex flex-col cursor-pointer"
    style={{
      background: 'var(--surface)',
      border: '1px solid var(--hairline)',
      'border-radius': '8px',
      padding: '16px',
      gap: '10px',
      'min-height': '132px',
      transition: 'border-color var(--t-fast), transform var(--t-fast)',
    }}
  >
    <div class="flex items-start justify-between">
      <PrefixBadge prefix={props.project.prefix} size="md" />
      <span
        class="mono"
        style={{ color: 'var(--ink-4)', 'font-size': '10.5px' }}
      >
        {relativeTime(props.project.updated_at)}
      </span>
    </div>
    <div>
      <div style={{ 'font-size': '14px', 'font-weight': 600, 'margin-bottom': '2px' }}>
        {props.project.name}
      </div>
      <div
        style={{
          color: 'var(--ink-3)',
          'font-size': '12px',
          'line-height': 1.45,
          display: '-webkit-box',
          '-webkit-line-clamp': 2,
          '-webkit-box-orient': 'vertical',
          overflow: 'hidden',
        }}
      >
        {props.project.description ?? (
          <span style={{ color: 'var(--ink-4)', 'font-style': 'italic' }}>
            No description
          </span>
        )}
      </div>
    </div>
    <div class="flex-1" />
    <div
      class="flex items-center"
      style={{
        gap: '16px',
        'font-size': '11.5px',
        color: 'var(--ink-3)',
        'border-top': '1px solid var(--hairline-soft)',
        'padding-top': '8px',
      }}
    >
      <span>
        <span class="mono" style={{ color: 'var(--ink)' }}>
          {props.openCount}
        </span>{' '}
        open
      </span>
      <span>
        <span class="mono" style={{ color: 'var(--ink-2)' }}>
          {props.ticketCount}
        </span>{' '}
        total
      </span>
    </div>
  </div>
)

export default ProjectsPage
