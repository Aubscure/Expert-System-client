// app/utils/sanitize.ts
// Mandatory wrapper around DOMPurify for any v-html usage.
// Install: npm install dompurify @types/dompurify
// Usage: v-html="sanitize(someHtml)"

// DOMPurify only runs in the browser — guard for SSR
let DOMPurify: any = null

if (import.meta.client) {
  DOMPurify = (await import('dompurify')).default
}

export function sanitize(dirty: string): string {
  if (!DOMPurify) return ''  // SSR: return empty — never render untrusted HTML server-side
  return DOMPurify.sanitize(dirty, {
    ALLOWED_TAGS:  ['b', 'i', 'em', 'strong', 'p', 'br'],
    ALLOWED_ATTR:  [],  // No attributes at all — prevents href injection
  })
}