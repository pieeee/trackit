import type { Project, ProjectCreate, ProjectUpdate } from '~/types/api'
import { http } from './http'

export const projectsService = {
  list: (query?: { skip?: number; limit?: number }) =>
    http.get<Project[]>('/projects', { query }),
  get: (id: number) => http.get<Project>(`/projects/${id}`),
  create: (data: ProjectCreate) => http.post<Project>('/projects', data),
  update: (id: number, data: ProjectUpdate) =>
    http.patch<Project>(`/projects/${id}`, data),
  delete: (id: number) => http.del(`/projects/${id}`),
}
