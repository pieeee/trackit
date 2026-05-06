import type { Priority, Status } from '~/types/api'

export const qk = {
  projects: {
    all: ['projects'] as const,
    list: (params?: { skip?: number; limit?: number }) =>
      ['projects', 'list', params ?? {}] as const,
    detail: (id: number) => ['projects', 'detail', id] as const,
  },
  projectTags: {
    all: ['project-tags'] as const,
    list: (params?: { project_id?: number }) =>
      ['project-tags', 'list', params ?? {}] as const,
    detail: (id: number) => ['project-tags', 'detail', id] as const,
  },
  tickets: {
    all: ['tickets'] as const,
    list: (params?: {
      project_id?: number
      status_filter?: Status
      priority?: Priority
    }) => ['tickets', 'list', params ?? {}] as const,
    detail: (id: number) => ['tickets', 'detail', id] as const,
  },
} as const
