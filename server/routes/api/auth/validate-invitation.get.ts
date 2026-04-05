// server/routes/api/auth/validate-invitation.get.ts

import { defineEventHandler, getQuery, createError } from 'h3'

export default defineEventHandler(async (event) => {
  const { token } = getQuery(event)
  const config = useRuntimeConfig()

  if (!token || typeof token !== 'string') {
    throw createError({ statusCode: 400, message: 'Token is required.' })
  }

  // Basic UUID format check — do not hit the DB with garbage input
  const uuidRegex = /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i
  if (!uuidRegex.test(token)) {
    throw createError({ statusCode: 422, message: 'Invalid token format.' })
  }

  const result = await $fetch(
    `${config.laravelApiUrl}/invitations/validate?token=${token}`,
    { ignoreResponseError: true }
  ).catch(() => {
    throw createError({ statusCode: 503, message: 'Service unavailable.' })
  })

  return result
})