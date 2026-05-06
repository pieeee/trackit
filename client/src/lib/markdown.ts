import DOMPurify from 'dompurify'
import { marked } from 'marked'

// Configure once at module load (per marked docs: don't call use() inside
// component bodies — extensions accumulate and eventually recurse).
marked.use({
  gfm: true, // GitHub flavor: task lists, strikethrough, tables, autolinks
  breaks: true, // single newline → <br>, matches GH comment behavior
})

// Allow the GFM task-list checkbox shape marked emits.
const SANITIZE_OPTIONS = { ADD_ATTR: ['checked'] }

/**
 * Render a markdown string to sanitized HTML, ready to drop into innerHTML.
 * marked itself does NOT sanitize — DOMPurify is required to defend against XSS.
 */
export function renderMarkdown(src: string): string {
  if (!src.trim()) {
    return '<p class="md-empty">Nothing to preview yet.</p>'
  }
  // marked.parse is sync when no async options are set.
  const raw = marked.parse(src, { async: false }) as string
  // DOMPurify.sanitize can return TrustedHTML | string depending on config;
  // coerce to string for innerHTML use.
  return String(DOMPurify.sanitize(raw, SANITIZE_OPTIONS))
}
