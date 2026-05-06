import { useLocation, useNavigate, type RouteSectionProps } from '@solidjs/router'
import { onCleanup, onMount, type Component } from 'solid-js'
import { Sidebar } from './Sidebar'
import { Topbar } from './Topbar'
import { TicketDetailDrawer } from '~/app/TicketDetailDrawer'
import { CreateTicketModal } from '~/app/CreateTicketModal'
import { SearchPalette } from '~/app/SearchPalette'
import { useUiState } from '~/store/uiState'
import { useToast } from '~/store/toast'

export const RootLayout: Component<RouteSectionProps> = (props) => {
  const ui = useUiState()
  const toast = useToast()
  const location = useLocation()
  const navigate = useNavigate()

  const projectMatch = () => {
    const m = location.pathname.match(/^\/projects\/(\d+)/)
    return m ? Number(m[1]) : null
  }

  const handleNewTicket = () => {
    const pid = projectMatch()
    if (pid) ui.setNewTicket({ projectId: pid })
    else toast.push('Pick a project first', 'error')
  }

  onMount(() => {
    const handler = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null
      if (
        target &&
        (target.tagName === 'INPUT' ||
          target.tagName === 'TEXTAREA' ||
          target.isContentEditable)
      )
        return
      if (e.key === '/') {
        e.preventDefault()
        ui.setSearchOpen(true)
      }
      if (e.key === 'c') {
        const pid = projectMatch()
        if (pid) {
          e.preventDefault()
          ui.setNewTicket({ projectId: pid })
        }
      }
      if (e.key === 'g') {
        const next = (e2: KeyboardEvent) => {
          if (e2.key === 'p') navigate('/')
          document.removeEventListener('keydown', next)
        }
        document.addEventListener('keydown', next)
      }
    }
    document.addEventListener('keydown', handler)
    onCleanup(() => document.removeEventListener('keydown', handler))
  })

  return (
    <div style={{ display: 'flex', height: '100%', 'min-height': 0 }}>
      <Sidebar
        mobileOpen={ui.mobileNav()}
        onMobileClose={() => ui.setMobileNav(false)}
      />
      <main
        class="flex flex-col"
        style={{ flex: 1, 'min-width': 0, position: 'relative' }}
      >
        <Topbar
          onNewTicket={handleNewTicket}
          onSearch={() => ui.setSearchOpen(true)}
          onMobileMenu={() => ui.setMobileNav(true)}
        />
        <div style={{ flex: 1, 'min-height': 0, overflow: 'hidden' }}>
          {props.children}
        </div>
      </main>

      <TicketDetailDrawer />
      <CreateTicketModal />
      <SearchPalette />
    </div>
  )
}
