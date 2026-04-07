// server/routes/api/public/[...path].ts
import { defineEventHandler, getMethod, readBody, getQuery, createError, setResponseStatus } from 'h3'

export default defineEventHandler(async (event) => {
  const config = useRuntimeConfig()

  const path   = (event.context.params as any)?.path ?? ''
  const query  = getQuery(event)
  const method = getMethod(event)

  const qs        = new URLSearchParams(query as Record<string, string>).toString()
  const targetUrl = `${config.laravelApiUrl}/${path}${qs ? `?${qs}` : ''}`

  const body = ['POST', 'PUT', 'PATCH'].includes(method)
    ? await readBody(event).catch(() => undefined)
    : undefined

  let laravelResponse: Response

  try {
    laravelResponse = await fetch(targetUrl, {
      method,
      body:    body ? JSON.stringify(body) : undefined,
      headers: {
        'Accept':       'application/json',
        'Content-Type': 'application/json',
      },
    })
  } catch (networkError) {
    console.error('[public-proxy] Network error reaching Laravel:', networkError)
    throw createError({ statusCode: 503, message: 'API service unavailable.' })
  }

  setResponseStatus(event, laravelResponse.status)

  const text = await laravelResponse.text()
  if (!text) return null

  try {
    return JSON.parse(text)
  } catch {
    console.error('[public-proxy] Laravel returned non-JSON:', text.slice(0, 200))
    throw createError({ statusCode: 502, message: 'Invalid response from API.' })
  }
})