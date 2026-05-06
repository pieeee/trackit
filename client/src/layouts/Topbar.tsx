import { useLocation, useNavigate } from '@solidjs/router'
import { ChevronRight, List, Moon, Plus, Search, Sun } from 'lucide-solid'
import { Show, type Component } from 'solid-js'
import { Button } from '~/components/ui/Button'
import { useProjects } from '~/hooks/useProjects'
import { usePreferences } from '~/store/preferences'

export const Topbar: Component<{
  onNewTicket: () => void
  onSearch: () => void
  onMobileMenu: () => void
}> = (props) => {
  const navigate = useNavigate()
  const location = useLocation()
  const projects = useProjects()
  const { prefs, toggleTheme } = usePreferences()

  const projectMatch = () => {
    const m = location.pathname.match(/^\/projects\/(\d+)(?:\/(settings))?/)
    if (!m) return null
    return {
      id: Number(m[1]),
      isSettings: m[2] === 'settings',
    }
  }

  const currentProject = () => {
    const pm = projectMatch()
    if (!pm) return undefined
    return projects.data?.find((p) => p.id === pm.id)
  }

  const isProjectsList = () => location.pathname === '/'

  return (
    <header
      class="flex items-center"
      style={{
        height: '48px',
        padding: '0 16px',
        'border-bottom': '1px solid var(--hairline)',
        gap: '12px',
        'flex-shrink': 0,
        background: 'var(--bg)',
      }}
    >
      <button
        onClick={props.onMobileMenu}
        class="mobile-only inline-flex items-center justify-center"
        style={{ width: '24px', height: '24px', color: 'var(--ink-2)' }}
      >
        <List size={16} />
      </button>

      <div class="flex items-center gap-2" style={{ 'font-size': '13px' }}>
        <button
          onClick={() => navigate('/')}
          style={{
            color: isProjectsList() ? 'var(--ink)' : 'var(--ink-3)',
          }}
        >
          Projects
        </button>
        <Show when={currentProject()}>
          {(proj) => (
            <>
              <ChevronRight size={11} style={{ color: 'var(--ink-4)' }} />
              <button
                onClick={() => navigate(`/projects/${proj().id}`)}
                class="flex items-center gap-2"
                style={{ color: 'var(--ink)', 'font-weight': 500 }}
              >
                <span
                  class="mono"
                  style={{
                    'font-size': '10.5px',
                    color: 'var(--ink-3)',
                    'letter-spacing': '0.05em',
                  }}
                >
                  {proj().prefix}
                </span>
                {proj().name}
              </button>
              <Show when={projectMatch()?.isSettings}>
                <ChevronRight size={11} style={{ color: 'var(--ink-4)' }} />
                <span style={{ color: 'var(--ink)' }}>Settings</span>
              </Show>
            </>
          )}
        </Show>
      </div>

      <div class="flex-1" />

      <button
        onClick={props.onSearch}
        class="flex items-center gap-2"
        style={{
          height: '28px',
          padding: '0 8px',
          background: 'var(--surface-2)',
          color: 'var(--ink-3)',
          border: '1px solid var(--hairline)',
          'border-radius': '5px',
          'font-size': '12px',
          'min-width': '220px',
          transition: 'border-color var(--t-fast)',
        }}
      >
        <Search size={12} />
        <span style={{ flex: 1, 'text-align': 'left' }}>
          Search projects, tickets…
        </span>
        <span class="kbd">/</span>
      </button>

      <button
        onClick={toggleTheme}
        title={prefs.theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
        aria-label="Toggle theme"
        class="inline-flex items-center justify-center"
        style={{
          width: '28px',
          height: '28px',
          color: 'var(--ink-3)',
          border: '1px solid var(--hairline)',
          'border-radius': '5px',
          background: 'var(--surface)',
        }}
      >
        <Show when={prefs.theme === 'dark'} fallback={<Moon size={13} />}>
          <Sun size={13} />
        </Show>
      </button>

      <Button
        variant="primary"
        icon={<Plus size={13} />}
        kbd="C"
        onClick={props.onNewTicket}
      >
        New ticket
      </Button>
    </header>
  )
}
