export type Status = 'todo' | 'in-progress' | 'in-review' | 'done'
export type Priority = 'low' | 'medium' | 'high'

export interface Project {
  id: number
  name: string
  description: string | null
  prefix: string
  created_at: string
  updated_at: string
}

export interface ProjectCreate {
  name: string
  description?: string | null
  prefix: string
}

export interface ProjectUpdate {
  name?: string
  description?: string | null
  prefix?: string
}

export interface ProjectTag {
  id: number
  project_id: number
  tag: string
  created_at: string
  updated_at: string
}

export interface ProjectTagCreate {
  project_id: number
  tag: string
}

export interface ProjectTagUpdate {
  tag?: string
}

export interface TagRef {
  id: number
  tag: string
}

export interface TicketRef {
  id: number
  title: string
}

export interface Ticket {
  id: number
  title: string
  description: string | null
  status: Status
  priority: Priority
  project_id: number
  tags: TagRef[]
  blockers: TicketRef[]
  created_at: string
  updated_at: string
}

export interface TicketCreate {
  title: string
  description?: string | null
  status?: Status
  priority?: Priority
  project_id: number
  tag_ids?: number[]
  blocker_ids?: number[]
}

export interface TicketUpdate {
  title?: string
  description?: string | null
  status?: Status
  priority?: Priority
  tag_ids?: number[]
  blocker_ids?: number[]
}

export const STATUSES: ReadonlyArray<{
  id: Status
  label: string
  varColor: string
  varSoft: string
}> = [
  { id: 'todo',        label: 'Todo',        varColor: 'var(--status-todo)',     varSoft: 'var(--status-todo-soft)' },
  { id: 'in-progress', label: 'In Progress', varColor: 'var(--status-progress)', varSoft: 'var(--status-progress-soft)' },
  { id: 'in-review',   label: 'In Review',   varColor: 'var(--status-review)',   varSoft: 'var(--status-review-soft)' },
  { id: 'done',        label: 'Done',        varColor: 'var(--status-done)',     varSoft: 'var(--status-done-soft)' },
]

export const PRIORITIES: ReadonlyArray<{
  id: Priority
  label: string
  varColor: string
}> = [
  { id: 'low',    label: 'Low',    varColor: 'var(--pri-low)' },
  { id: 'medium', label: 'Medium', varColor: 'var(--pri-med)' },
  { id: 'high',   label: 'High',   varColor: 'var(--pri-high)' },
]
