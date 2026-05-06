import {
  useMutation,
  useQuery,
  useQueryClient,
} from '@tanstack/solid-query'
import { qk } from '~/lib/queryKeys'
import { ticketsService } from '~/services'
import type {
  Priority,
  Status,
  TicketCreate,
  TicketUpdate,
} from '~/types/api'

export function useTickets(filters: () => {
  project_id?: number
  status_filter?: Status
  priority?: Priority
}) {
  return useQuery(() => ({
    queryKey: qk.tickets.list(filters()),
    queryFn: () => ticketsService.list(filters()),
  }))
}

export function useTicket(id: () => number | undefined) {
  return useQuery(() => ({
    queryKey: qk.tickets.detail(id() ?? -1),
    queryFn: () => ticketsService.get(id() as number),
    enabled: id() !== undefined,
  }))
}

export function useCreateTicket() {
  const qc = useQueryClient()
  return useMutation(() => ({
    mutationFn: (data: TicketCreate) => ticketsService.create(data),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: qk.tickets.all })
    },
  }))
}

export function useUpdateTicket() {
  const qc = useQueryClient()
  return useMutation(() => ({
    mutationFn: ({ id, data }: { id: number; data: TicketUpdate }) =>
      ticketsService.update(id, data),
    onSuccess: (ticket) => {
      qc.invalidateQueries({ queryKey: qk.tickets.all })
      qc.setQueryData(qk.tickets.detail(ticket.id), ticket)
    },
  }))
}

export function useDeleteTicket() {
  const qc = useQueryClient()
  return useMutation(() => ({
    mutationFn: (id: number) => ticketsService.delete(id),
    onSuccess: (_data, id) => {
      qc.invalidateQueries({ queryKey: qk.tickets.all })
      qc.removeQueries({ queryKey: qk.tickets.detail(id) })
    },
  }))
}
