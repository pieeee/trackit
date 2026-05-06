import { useNavigate, useLocation } from '@solidjs/router'
import { For, Show, createSignal, type Component } from 'solid-js'
import {
  PanelLeft,
  Plus,
  FolderKanban,
  Settings as SettingsIcon,
} from 'lucide-solid'
import { Logo } from '~/components/Logo'
import { useProjects } from '~/hooks/useProjects'
import { usePreferences } from '~/store/preferences'
import type { Project } from '~/types/api'

export const Sidebar: Component<{
  mobileOpen: boolean
  onMobileClose: () => void
}> = (props) => {
  const { prefs, toggleSidebar } = usePreferences()
  const navigate = useNavigate()
  const location = useLocation()
  const projects = useProjects()

  const collapsed = () => prefs.sidebarCollapsed
  const w = () => (collapsed() ? 56 : 232)

  const isOnProjects = () => location.pathname === '/'
  const activeProjectId = (): number | null => {
    const m = location.pathname.match(/^\/projects\/(\d+)/)
    return m ? Number(m[1]) : null
  }

  return (
    <>
      <Show when={props.mobileOpen}>
        <div
          onClick={props.onMobileClose}
          class="mobile-only fixed inset-0 z-50"
          style={{ background: 'rgb(0 0 0 / 0.3)' }}
        />
      </Show>
      <aside
        class="trk-sidebar flex flex-col overflow-hidden"
        classList={{ 'mobile-open': props.mobileOpen }}
        style={{
          width: `${w()}px`,
          'flex-shrink': 0,
          'border-right': '1px solid var(--hairline)',
          background: 'var(--bg)',
          transition: 'width var(--t-med) var(--ease)',
        }}
      >
        <div
          class="flex items-center"
          style={{ padding: '12px 12px 8px', gap: '8px', height: '48px', 'flex-shrink': 0 }}
        >
          <Logo />
          <Show when={!collapsed()}>
            <span
              style={{
                'font-size': '14px',
                'font-weight': 600,
                'letter-spacing': '-0.01em',
                flex: 1,
              }}
            >
              Trackit
            </span>
          </Show>
          <button
            onClick={toggleSidebar}
            class="desktop-only inline-flex items-center justify-center"
            style={{
              color: 'var(--ink-3)',
              width: '24px',
              height: '24px',
              'border-radius': '4px',
            }}
            title={collapsed() ? 'Expand sidebar' : 'Collapse sidebar'}
          >
            <PanelLeft size={13} />
          </button>
        </div>

        <Show when={!collapsed()}>
          <div class="flex flex-col" style={{ padding: '4px 8px' }}>
            <SideItem
              active={isOnProjects()}
              icon={<FolderKanban size={13} />}
              label="All projects"
              onClick={() => navigate('/')}
            />
          </div>
          <div class="flex items-center" style={{ padding: '14px 14px 4px' }}>
            <span
              style={{
                'font-size': '10.5px',
                'font-weight': 600,
                color: 'var(--ink-4)',
                'text-transform': 'uppercase',
                'letter-spacing': '0.08em',
                flex: 1,
              }}
            >
              Projects
            </span>
            <button
              onClick={() => navigate('/')}
              title="New project"
              class="inline-flex items-center justify-center"
              style={{
                color: 'var(--ink-3)',
                width: '20px',
                height: '20px',
                'border-radius': '3px',
              }}
            >
              <Plus size={11} />
            </button>
          </div>
        </Show>

        <div
          class="flex flex-col"
          style={{ padding: '0 8px', 'overflow-y': 'auto', flex: 1, gap: '1px' }}
        >
          <For each={projects.data}>
            {(p) => (
              <SideProject
                project={p}
                active={activeProjectId() === p.id}
                collapsed={collapsed()}
                onClick={() => navigate(`/projects/${p.id}`)}
                onSettings={() => navigate(`/projects/${p.id}/settings`)}
              />
            )}
          </For>
        </div>

        <Show when={!collapsed()}>
          <div
            style={{
              padding: '12px',
              'border-top': '1px solid var(--hairline-soft)',
              'font-size': '11px',
              color: 'var(--ink-4)',
            }}
          >
            <div class="flex items-center gap-1.5">
              <span>Press</span>
              <span class="kbd">/</span>
              <span>to search</span>
            </div>
          </div>
        </Show>
      </aside>
    </>
  )
}

const SideItem: Component<{
  active?: boolean
  icon: any
  label: string
  onClick: () => void
}> = (props) => (
  <button
    onClick={props.onClick}
    class="flex items-center gap-2"
    style={{
      padding: '5px 8px',
      'border-radius': '4px',
      background: props.active ? 'var(--surface-2)' : 'transparent',
      color: props.active ? 'var(--ink)' : 'var(--ink-2)',
      'font-size': '12.5px',
      'font-weight': props.active ? 500 : 400,
      transition: 'background var(--t-fast)',
      height: '26px',
    }}
  >
    <span style={{ color: 'var(--ink-3)', 'flex-shrink': 0, display: 'inline-flex' }}>
      {props.icon}
    </span>
    <span class="flex-1 truncate text-left">{props.label}</span>
  </button>
)

const SideProject: Component<{
  project: Project
  active: boolean
  collapsed: boolean
  onClick: () => void
  onSettings: () => void
}> = (props) => {
  const [hovered, setHovered] = createSignal(false)

  return (
    <Show
      when={!props.collapsed}
      fallback={
        <button
          onClick={props.onClick}
          title={props.project.name}
          class="inline-flex items-center justify-center"
          style={{
            width: '40px',
            height: '32px',
            'border-radius': '4px',
            background: props.active ? 'var(--surface-2)' : 'transparent',
            'margin-bottom': '1px',
          }}
        >
          <span
            class="mono"
            style={{
              'font-size': '10px',
              'font-weight': 600,
              color: props.active ? 'var(--ink)' : 'var(--ink-3)',
              'letter-spacing': '0.05em',
            }}
          >
            {props.project.prefix}
          </span>
        </button>
      }
    >
      <div
        class="flex flex-col"
        onMouseEnter={() => setHovered(true)}
        onMouseLeave={() => setHovered(false)}
      >
        <button
          onClick={props.onClick}
          class="flex items-center gap-2"
          style={{
            padding: '5px 8px',
            'border-radius': '4px',
            background: props.active ? 'var(--surface-2)' : 'transparent',
            color: props.active ? 'var(--ink)' : 'var(--ink-2)',
            'font-size': '12.5px',
            'font-weight': props.active ? 500 : 400,
            transition: 'background var(--t-fast)',
            height: '28px',
          }}
        >
          <span
            class="mono"
            style={{
              'font-size': '9.5px',
              'font-weight': 600,
              color: 'var(--ink-3)',
              'letter-spacing': '0.05em',
              width: '28px',
              'flex-shrink': 0,
              padding: '1px 0',
              'text-align': 'center',
              border: '1px solid var(--hairline)',
              'border-radius': '3px',
              background: 'var(--surface)',
            }}
          >
            {props.project.prefix}
          </span>
          <span class="flex-1 truncate text-left">{props.project.name}</span>
          <Show when={hovered() || props.active}>
            <span
              onClick={(e) => {
                e.stopPropagation()
                props.onSettings()
              }}
              title="Project settings"
              class="inline-flex"
              style={{
                color: 'var(--ink-3)',
                padding: '2px',
                'border-radius': '3px',
              }}
            >
              <SettingsIcon size={11} />
            </span>
          </Show>
        </button>
      </div>
    </Show>
  )
}
