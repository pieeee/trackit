import {
  useMutation,
  useQuery,
  useQueryClient,
} from '@tanstack/solid-query'
import { qk } from '~/lib/queryKeys'
import { projectTagsService } from '~/services'
import type { ProjectTagCreate, ProjectTagUpdate } from '~/types/api'

export function useProjectTags(projectId: () => number | undefined) {
  return useQuery(() => ({
    queryKey: qk.projectTags.list({ project_id: projectId() }),
    queryFn: () =>
      projectTagsService.list(
        projectId() ? { project_id: projectId() } : undefined,
      ),
  }))
}

export function useCreateProjectTag() {
  const qc = useQueryClient()
  return useMutation(() => ({
    mutationFn: (data: ProjectTagCreate) => projectTagsService.create(data),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: qk.projectTags.all })
    },
  }))
}

export function useUpdateProjectTag() {
  const qc = useQueryClient()
  return useMutation(() => ({
    mutationFn: ({ id, data }: { id: number; data: ProjectTagUpdate }) =>
      projectTagsService.update(id, data),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: qk.projectTags.all })
      qc.invalidateQueries({ queryKey: qk.tickets.all })
    },
  }))
}

export function useDeleteProjectTag() {
  const qc = useQueryClient()
  return useMutation(() => ({
    mutationFn: (id: number) => projectTagsService.delete(id),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: qk.projectTags.all })
      qc.invalidateQueries({ queryKey: qk.tickets.all })
    },
  }))
}
