// server/routes/api/proxy/[...path].ts
// Catch-all proxy for all authenticated API calls
// Browser hits /api/proxy/expert/questionnaires
// Nuxt server reads the HttpOnly cookie and forwards to Laravel with Bearer token

import { defineEventHandler, getCookie, getMethod, readBody, getQuery, createError, H3Event } from 'h3'

export default defineEventHandler(async (event: H3Event) => {
  const config = useRuntimeConfig()
  const token  = getCookie(event, 'auth_token')

  // If no token cookie exists, the user is not authenticated
  if (!token) {
    throw createError({ statusCode: 401, message: 'Unauthenticated.' })
  }

  // Build the target Laravel URL from the incoming path
  // /api/proxy/expert/questionnaires → /expert/questionnaires
  const path   = event.context.params?.path ?? ''
  const query  = getQuery(event)
  const method = getMethod(event)

  const queryString = new URLSearchParams(query as Record<string, string>).toString()
  const targetUrl   = `${config.laravelApiUrl}/${path}${queryString ? `?${queryString}` : ''}`

  // Read body for mutation methods
  const body = ['POST', 'PUT', 'PATCH'].includes(method)
    ? await readBody(event)
    : undefined

  const response = await $fetch.raw(targetUrl, {
    method:  method as any,
    body,
    headers: {
      // Attach the token server-side — browser never sees this header construction
      Authorization: `Bearer ${token}`,
      Accept:        'application/json',
      'Content-Type': 'application/json',
    },
    ignoreResponseError: true,
  }).catch(() => {
    throw createError({ statusCode: 503, message: 'API service unavailable.' })
  })

  // Forward the status code and body from Laravel back to the browser
  event.node.res.statusCode = response.status
  return response._data
})