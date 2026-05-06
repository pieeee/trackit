import {
  createContext,
  createSignal,
  useContext,
  type JSX,
  type Setter,
} from 'solid-js'

export interface NewTicketContext {
  projectId: number
  status?: string
}

interface UiStateValue {
  openTicketId: () => number | null
  setOpenTicketId: Setter<number | null>
  newTicket: () => NewTicketContext | null
  setNewTicket: Setter<NewTicketContext | null>
  searchOpen: () => boolean
  setSearchOpen: Setter<boolean>
  mobileNav: () => boolean
  setMobileNav: Setter<boolean>
}

const UiStateContext = createContext<UiStateValue>()

export function UiStateProvider(props: { children: JSX.Element }) {
  const [openTicketId, setOpenTicketId] = createSignal<number | null>(null)
  const [newTicket, setNewTicket] = createSignal<NewTicketContext | null>(null)
  const [searchOpen, setSearchOpen] = createSignal(false)
  const [mobileNav, setMobileNav] = createSignal(false)

  return (
    <UiStateContext.Provider
      value={{
        openTicketId,
        setOpenTicketId,
        newTicket,
        setNewTicket,
        searchOpen,
        setSearchOpen,
        mobileNav,
        setMobileNav,
      }}
    >
      {props.children}
    </UiStateContext.Provider>
  )
}

export function useUiState() {
  const ctx = useContext(UiStateContext)
  if (!ctx) throw new Error('useUiState must be used inside UiStateProvider')
  return ctx
}
