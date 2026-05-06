import type {
  Priority,
  Status,
  Ticket,
  TicketCreate,
  TicketUpdate,
} from '~/types/api'
import { http } from './http'

export const ticketsService = {
  list: (query?: {
    project_id?: number
    status_filter?: Status
    priority?: Priority
    skip?: number
    limit?: number
  }) => http.get<Ticket[]>('/tickets', { query }),
  get: (id: number) => http.get<Ticket>(`/tickets/${id}`),
  create: (data: TicketCreate) => http.post<Ticket>('/tickets', data),
  update: (id: number, data: TicketUpdate) =>
    http.patch<Ticket>(`/tickets/${id}`, data),
  delete: (id: number) => http.del(`/tickets/${id}`),
}
