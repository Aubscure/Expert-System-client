// server/routes/api/proxy/[...path].ts
import { defineEventHandler, getCookie, getMethod, readBody, getQuery, createError, setResponseStatus } from 'h3'

export default defineEventHandler(async (event) => {
  const config = useRuntimeConfig()
  const token  = getCookie(event, 'auth_token')

  if (!token) {
    throw createError({ statusCode: 401, message: 'Unauthenticated.' })
  }

  const path   = (event.context.params as any)?.path ?? ''
  const query  = getQuery(event)
  const method = getMethod(event)

  const qs        = new URLSearchParams(query as Record<string, string>).toString()
  const targetUrl = `${config.laravelApiUrl}/${path}${qs ? `?${qs}` : ''}`

  const body = ['POST', 'PUT', 'PATCH'].includes(method)
    ? await readBody(event).catch(() => undefined)
    : undefined

  // Use native fetch — more predictable than $fetch.raw for proxy use
  let laravelResponse: Response

  try {
    laravelResponse = await fetch(targetUrl, {
      method,
      body:    body ? JSON.stringify(body) : undefined,
      headers: {
        'Authorization': `Bearer ${token}`,
        'Accept':        'application/json',
        'Content-Type':  'application/json',
      },
    })
  } catch (networkError) {
    // Laravel is unreachable (XAMPP not running, wrong port, etc.)
    console.error('[proxy] Network error reaching Laravel:', networkError)
    throw createError({ statusCode: 503, message: 'API service unavailable.' })
  }

  // Forward Laravel's status code back to the browser
  setResponseStatus(event, laravelResponse.status)

  // Parse response body — handle empty responses (204 No Content)
  const text = await laravelResponse.text()
  if (!text) return null

  try {
    return JSON.parse(text)
  } catch {
    // Laravel returned non-JSON (HTML error page, plain text, etc.)
    console.error('[proxy] Laravel returned non-JSON:', text.slice(0, 200))
    throw createError({ statusCode: 502, message: 'Invalid response from API.' })
  }
})