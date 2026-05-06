import {
  createContext,
  createEffect,
  useContext,
  type JSX,
} from 'solid-js'
import { createStore } from 'solid-js/store'

export type Theme = 'light' | 'dark'

export interface Preferences {
  theme: Theme
  sidebarCollapsed: boolean
}

const DEFAULTS: Preferences = {
  theme: 'light',
  sidebarCollapsed: false,
}

const STORAGE_KEY = 'trackit.preferences'

function load(): Preferences {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return DEFAULTS
    return { ...DEFAULTS, ...(JSON.parse(raw) as Partial<Preferences>) }
  } catch {
    return DEFAULTS
  }
}

interface PreferencesContextValue {
  prefs: Preferences
  setPref: <K extends keyof Preferences>(key: K, value: Preferences[K]) => void
  toggleTheme: () => void
  toggleSidebar: () => void
}

const PreferencesContext = createContext<PreferencesContextValue>()

export function PreferencesProvider(props: { children: JSX.Element }) {
  const [prefs, setPrefs] = createStore<Preferences>(load())

  const setPref: PreferencesContextValue['setPref'] = (key, value) => {
    setPrefs(key, value)
    try {
      localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({ ...prefs, [key]: value }),
      )
    } catch {
      // ignore — private mode, etc.
    }
  }

  const toggleTheme = () =>
    setPref('theme', prefs.theme === 'light' ? 'dark' : 'light')
  const toggleSidebar = () => setPref('sidebarCollapsed', !prefs.sidebarCollapsed)

  createEffect(() => {
    document.documentElement.setAttribute('data-theme', prefs.theme)
  })

  return (
    <PreferencesContext.Provider
      value={{ prefs, setPref, toggleTheme, toggleSidebar }}
    >
      {props.children}
    </PreferencesContext.Provider>
  )
}

export function usePreferences() {
  const ctx = useContext(PreferencesContext)
  if (!ctx)
    throw new Error('usePreferences must be used inside PreferencesProvider')
  return ctx
}
