import {
  Bold,
  Code,
  Eye,
  Heading2,
  Image as ImageIcon,
  Italic,
  Link as LinkIcon,
  List,
  ListChecks,
  ListOrdered,
  Minus,
  Pencil,
  Quote,
  SquareCode,
  Strikethrough,
} from 'lucide-solid'
import {
  For,
  Index,
  Show,
  createMemo,
  createSignal,
  type Component,
  type JSX,
} from 'solid-js'
import { renderMarkdown } from '~/lib/markdown'

type Mode = 'write' | 'preview'

interface Tool {
  name: string
  icon: () => JSX.Element
  shortcut?: string
  run: (ta: HTMLTextAreaElement) => string
}

interface ToolGroup {
  group: string
  items: Tool[]
}

/* Selection helpers — pure string transforms over a textarea. */
function wrapSelection(
  ta: HTMLTextAreaElement,
  before: string,
  after: string = before,
  placeholder = '',
): string {
  const start = ta.selectionStart
  const end = ta.selectionEnd
  const val = ta.value
  const sel = val.slice(start, end) || placeholder
  const next = val.slice(0, start) + before + sel + after + val.slice(end)
  ta.value = next
  const cursor = start + before.length
  ta.setSelectionRange(cursor, cursor + sel.length)
  ta.focus()
  return next
}

function linePrefix(ta: HTMLTextAreaElement, prefix: string): string {
  const start = ta.selectionStart
  const end = ta.selectionEnd
  const val = ta.value
  const lineStart = val.lastIndexOf('\n', start - 1) + 1
  const lineEnd = val.indexOf('\n', end)
  const sliceEnd = lineEnd === -1 ? val.length : lineEnd
  const block = val.slice(lineStart, sliceEnd)
  const transformed = block
    .split('\n')
    .map((l) => prefix + l)
    .join('\n')
  const next = val.slice(0, lineStart) + transformed + val.slice(sliceEnd)
  ta.value = next
  ta.setSelectionRange(
    lineStart + prefix.length,
    lineStart + transformed.length,
  )
  ta.focus()
  return next
}

function insertBlock(ta: HTMLTextAreaElement, block: string): string {
  const start = ta.selectionStart
  const end = ta.selectionEnd
  const val = ta.value
  const before = val.slice(0, start)
  const needsNl = before && !before.endsWith('\n') ? '\n' : ''
  const next = before + needsNl + block + val.slice(end)
  ta.value = next
  const pos = before.length + needsNl.length + block.length
  ta.setSelectionRange(pos, pos)
  ta.focus()
  return next
}

const TOOL_GROUPS: ToolGroup[] = [
  {
    group: 'inline',
    items: [
      {
        name: 'Bold',
        icon: () => <Bold size={14} />,
        shortcut: '⌘B',
        run: (ta) => wrapSelection(ta, '**', '**', 'bold text'),
      },
      {
        name: 'Italic',
        icon: () => <Italic size={14} />,
        shortcut: '⌘I',
        run: (ta) => wrapSelection(ta, '*', '*', 'italic'),
      },
      {
        name: 'Strikethrough',
        icon: () => <Strikethrough size={14} />,
        run: (ta) => wrapSelection(ta, '~~', '~~', 'strike'),
      },
      {
        name: 'Inline code',
        icon: () => <Code size={14} />,
        shortcut: '⌘E',
        run: (ta) => wrapSelection(ta, '`', '`', 'code'),
      },
    ],
  },
  {
    group: 'block',
    items: [
      {
        name: 'Heading',
        icon: () => <Heading2 size={14} />,
        run: (ta) => linePrefix(ta, '## '),
      },
      {
        name: 'Quote',
        icon: () => <Quote size={14} />,
        run: (ta) => linePrefix(ta, '> '),
      },
      {
        name: 'Code block',
        icon: () => <SquareCode size={14} />,
        run: (ta) => insertBlock(ta, '```\n\n```\n'),
      },
    ],
  },
  {
    group: 'list',
    items: [
      {
        name: 'Bulleted list',
        icon: () => <List size={14} />,
        run: (ta) => linePrefix(ta, '- '),
      },
      {
        name: 'Numbered list',
        icon: () => <ListOrdered size={14} />,
        run: (ta) => linePrefix(ta, '1. '),
      },
      {
        name: 'Task list',
        icon: () => <ListChecks size={14} />,
        run: (ta) => linePrefix(ta, '- [ ] '),
      },
    ],
  },
  {
    group: 'insert',
    items: [
      {
        name: 'Link',
        icon: () => <LinkIcon size={14} />,
        shortcut: '⌘K',
        run: (ta) => wrapSelection(ta, '[', '](https://)', 'link text'),
      },
      {
        name: 'Image',
        icon: () => <ImageIcon size={14} />,
        run: (ta) => insertBlock(ta, '![alt text](https://)\n'),
      },
      {
        name: 'Divider',
        icon: () => <Minus size={14} />,
        run: (ta) => insertBlock(ta, '\n---\n\n'),
      },
    ],
  },
]

export const MarkdownEditor: Component<{
  value: string
  onChange: (next: string) => void
  onBlur?: (e: FocusEvent) => void
  placeholder?: string
  minHeight?: number
  autofocus?: boolean
}> = (props) => {
  const [mode, setMode] = createSignal<Mode>('write')
  let taRef: HTMLTextAreaElement | undefined

  const apply = (run: Tool['run']) => {
    if (!taRef) return
    const next = run(taRef)
    props.onChange(next)
  }

  const onKeyDown = (e: KeyboardEvent) => {
    const meta = e.metaKey || e.ctrlKey
    if (!meta) return
    const k = e.key.toLowerCase()
    const wrap: Record<string, [string, string, string]> = {
      b: ['**', '**', 'bold text'],
      i: ['*', '*', 'italic'],
      e: ['`', '`', 'code'],
    }
    if (wrap[k]) {
      e.preventDefault()
      const [b, a, p] = wrap[k]
      apply((ta) => wrapSelection(ta, b, a, p))
    } else if (k === 'k') {
      e.preventDefault()
      apply((ta) => wrapSelection(ta, '[', '](https://)', 'link text'))
    }
  }

  const previewHtml = createMemo(() => renderMarkdown(props.value || ''))
  const charCount = createMemo(() => (props.value || '').length)
  const minHeight = () => props.minHeight ?? 180

  return (
    <div
      class="md-editor"
      style={{
        border: '1px solid var(--hairline-strong)',
        'border-radius': '6px',
        background: 'var(--surface)',
        overflow: 'hidden',
        transition: 'border-color var(--t-fast)',
      }}
    >
      {/* Toolbar */}
      <div
        class="md-toolbar flex items-center"
        style={{
          height: '36px',
          padding: '0 6px',
          gap: '2px',
          'border-bottom': '1px solid var(--hairline-soft)',
          background: 'var(--surface-2)',
        }}
      >
        <Show
          when={mode() === 'write'}
          fallback={
            <span
              style={{
                color: 'var(--ink-3)',
                'font-size': '11.5px',
                'padding-left': '6px',
              }}
            >
              Preview
            </span>
          }
        >
          <Index each={TOOL_GROUPS}>
            {(group, gi) => (
              <>
                <Show when={gi > 0}>
                  <span
                    style={{
                      width: '1px',
                      height: '16px',
                      background: 'var(--hairline)',
                      margin: '0 4px',
                    }}
                  />
                </Show>
                <For each={group().items}>
                  {(tool) => (
                    <button
                      type="button"
                      title={tool.name + (tool.shortcut ? `  (${tool.shortcut})` : '')}
                      onClick={() => apply(tool.run)}
                      class="md-tb-btn inline-flex items-center justify-center"
                      style={{
                        width: '26px',
                        height: '26px',
                        'border-radius': '4px',
                        color: 'var(--ink-2)',
                        transition:
                          'background var(--t-fast), color var(--t-fast)',
                      }}
                    >
                      {tool.icon()}
                    </button>
                  )}
                </For>
              </>
            )}
          </Index>
        </Show>

        <div class="flex-1" />

        {/* Mode tabs */}
        <div
          class="flex"
          style={{
            padding: '2px',
            background: 'var(--surface)',
            border: '1px solid var(--hairline)',
            'border-radius': '5px',
          }}
        >
          <ModeTab
            id="write"
            label="Write"
            icon={<Pencil size={12} />}
            active={mode() === 'write'}
            onClick={() => setMode('write')}
          />
          <ModeTab
            id="preview"
            label="Preview"
            icon={<Eye size={12} />}
            active={mode() === 'preview'}
            onClick={() => setMode('preview')}
          />
        </div>
      </div>

      {/* Body */}
      <Show
        when={mode() === 'write'}
        fallback={
          <div
            class="md-preview"
            style={{
              'min-height': `${minHeight()}px`,
              padding: '14px 16px',
              'font-size': '13px',
              'line-height': 1.6,
              color: 'var(--ink)',
            }}
            // sanitized in renderMarkdown via DOMPurify
            innerHTML={previewHtml()}
          />
        }
      >
        <textarea
          ref={taRef}
          value={props.value}
          onInput={(e) => props.onChange(e.currentTarget.value)}
          onBlur={(e) => props.onBlur?.(e)}
          onKeyDown={onKeyDown}
          placeholder={props.placeholder ?? 'Add a description… markdown supported'}
          autofocus={props.autofocus}
          style={{
            display: 'block',
            width: '100%',
            'min-height': `${minHeight()}px`,
            padding: '12px 14px',
            border: 'none',
            outline: 'none',
            background: 'transparent',
            'font-family': 'var(--font-mono)',
            'font-size': '12.5px',
            'line-height': 1.6,
            color: 'var(--ink)',
            resize: 'vertical',
          }}
        />
      </Show>

      {/* Footer */}
      <div
        class="flex items-center"
        style={{
          height: '26px',
          padding: '0 10px',
          'border-top': '1px solid var(--hairline-soft)',
          background: 'var(--surface-2)',
          'font-size': '10.5px',
          color: 'var(--ink-4)',
          'font-family': 'var(--font-mono)',
          gap: '10px',
        }}
      >
        <span>Markdown supported</span>
        <div class="flex-1" />
        <span>{charCount()} chars</span>
      </div>
    </div>
  )
}

const ModeTab: Component<{
  id: Mode
  label: string
  icon: JSX.Element
  active: boolean
  onClick: () => void
}> = (props) => (
  <button
    type="button"
    onClick={props.onClick}
    class="inline-flex items-center"
    style={{
      gap: '5px',
      height: '22px',
      padding: '0 8px',
      'font-size': '11.5px',
      'font-weight': 500,
      color: props.active ? 'var(--ink)' : 'var(--ink-3)',
      background: props.active ? 'var(--surface-2)' : 'transparent',
      'border-radius': '3px',
      transition: 'background var(--t-fast), color var(--t-fast)',
    }}
  >
    {props.icon}
    {props.label}
  </button>
)
