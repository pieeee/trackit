/* @refresh reload */
import { render } from 'solid-js/web'
import { Router } from '@solidjs/router'
import { QueryClient, QueryClientProvider } from '@tanstack/solid-query'
import './index.css'
import { routes } from '~/routes'
import { PreferencesProvider } from '~/store/preferences'
import { ToastProvider } from '~/store/toast'
import { UiStateProvider } from '~/store/uiState'

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 30_000,
      refetchOnWindowFocus: false,
    },
  },
})

const root = document.getElementById('root')

render(
  () => (
    <QueryClientProvider client={queryClient}>
      <PreferencesProvider>
        <ToastProvider>
          <UiStateProvider>
            <Router>{routes}</Router>
          </UiStateProvider>
        </ToastProvider>
      </PreferencesProvider>
    </QueryClientProvider>
  ),
  root!,
)
