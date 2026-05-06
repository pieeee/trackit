import {
  useMutation,
  useQuery,
  useQueryClient,
} from '@tanstack/solid-query'
import { qk } from '~/lib/queryKeys'
import { projectsService } from '~/services'
import type { ProjectCreate, ProjectUpdate } from '~/types/api'

export function useProjects() {
  return useQuery(() => ({
    queryKey: qk.projects.list(),
    queryFn: () => projectsService.list(),
  }))
}

export function useProject(id: () => number | undefined) {
  return useQuery(() => ({
    queryKey: qk.projects.detail(id() ?? -1),
    queryFn: () => projectsService.get(id() as number),
    enabled: id() !== undefined,
  }))
}

export function useCreateProject() {
  const qc = useQueryClient()
  return useMutation(() => ({
    mutationFn: (data: ProjectCreate) => projectsService.create(data),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: qk.projects.all })
    },
  }))
}

export function useUpdateProject() {
  const qc = useQueryClient()
  return useMutation(() => ({
    mutationFn: ({ id, data }: { id: number; data: ProjectUpdate }) =>
      projectsService.update(id, data),
    onSuccess: (project) => {
      qc.invalidateQueries({ queryKey: qk.projects.all })
      qc.setQueryData(qk.projects.detail(project.id), project)
    },
  }))
}

export function useDeleteProject() {
  const qc = useQueryClient()
  return useMutation(() => ({
    mutationFn: (id: number) => projectsService.delete(id),
    onSuccess: (_data, id) => {
      qc.invalidateQueries({ queryKey: qk.projects.all })
      qc.removeQueries({ queryKey: qk.projects.detail(id) })
      qc.invalidateQueries({ queryKey: qk.tickets.all })
      qc.invalidateQueries({ queryKey: qk.projectTags.all })
    },
  }))
}
