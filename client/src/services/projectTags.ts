import type {
  ProjectTag,
  ProjectTagCreate,
  ProjectTagUpdate,
} from '~/types/api'
import { http } from './http'

export const projectTagsService = {
  list: (query?: { project_id?: number; skip?: number; limit?: number }) =>
    http.get<ProjectTag[]>('/project-tags', { query }),
  get: (id: number) => http.get<ProjectTag>(`/project-tags/${id}`),
  create: (data: ProjectTagCreate) =>
    http.post<ProjectTag>('/project-tags', data),
  update: (id: number, data: ProjectTagUpdate) =>
    http.patch<ProjectTag>(`/project-tags/${id}`, data),
  delete: (id: number) => http.del(`/project-tags/${id}`),
}
