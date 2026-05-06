import {
  createContext,
  createSignal,
  For,
  Show,
  useContext,
  type JSX,
} from 'solid-js'
import { Portal } from 'solid-js/web'
import { Check, Sparkles, TriangleAlert, X } from 'lucide-solid'

export type ToastKind = 'info' | 'success' | 'error'
export interface Toast {
  id: string
  message: string
  kind: ToastKind
}

interface ToastContextValue {
  push: (message: string, kind?: ToastKind) => void
  dismiss: (id: string) => void
}

const ToastContext = createContext<ToastContextValue>()

export function ToastProvider(props: { children: JSX.Element }) {
  const [toasts, setToasts] = createSignal<Toast[]>([])

  const push: ToastContextValue['push'] = (message, kind = 'info') => {
    const id = Math.random().toString(36).slice(2)
    setToasts((t) => [...t, { id, message, kind }])
    setTimeout(() => dismiss(id), 4000)
  }
  const dismiss: ToastContextValue['dismiss'] = (id) =>
    setToasts((t) => t.filter((x) => x.id !== id))

  return (
    <ToastContext.Provider value={{ push, dismiss }}>
      {props.children}
      <Portal>
        <div class="fixed right-4 bottom-4 z-[200] flex flex-col gap-2">
          <For each={toasts()}>
            {(t) => (
              <div
                class="flex items-center gap-2 rounded-md px-3 py-2 text-[12.5px] max-w-[360px]"
                style={{
                  background: 'var(--ink)',
                  color: 'var(--bg)',
                  'box-shadow': 'var(--shadow-pop)',
                  animation: 'slideInRight 200ms var(--ease)',
                }}
              >
                <span
                  style={{
                    color:
                      t.kind === 'error'
                        ? 'oklch(72% 0.16 25)'
                        : t.kind === 'success'
                          ? 'oklch(75% 0.13 150)'
                          : 'var(--bg)',
                  }}
                  class="inline-flex"
                >
                  <Show when={t.kind === 'error'}>
                    <TriangleAlert size={12} />
                  </Show>
                  <Show when={t.kind === 'success'}>
                    <Check size={12} />
                  </Show>
                  <Show when={t.kind === 'info'}>
                    <Sparkles size={12} />
                  </Show>
                </span>
                <span class="flex-1">{t.message}</span>
                <button
                  onClick={() => dismiss(t.id)}
                  style={{ color: 'var(--ink-4)' }}
                  class="inline-flex"
                >
                  <X size={11} />
                </button>
              </div>
            )}
          </For>
        </div>
      </Portal>
    </ToastContext.Provider>
  )
}

export function useToast() {
  const ctx = useContext(ToastContext)
  if (!ctx) throw new Error('useToast must be used inside ToastProvider')
  return ctx
}
