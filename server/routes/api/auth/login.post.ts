// server/routes/api/auth/login.post.ts

import { defineEventHandler, readBody, setCookie, createError } from 'h3'

export default defineEventHandler(async (event) => {
  const body = await readBody(event)
  const config = useRuntimeConfig()

  // Proxy the login request to Laravel — the browser never talks to Laravel directly
  const response = await $fetch<{ token: string; role: string; user: { id: number; name: string } }>(
    `${config.laravelApiUrl}/login`,
    {
      method: 'POST',
      body,
      // Do not throw on 4xx — we handle error forwarding below
      ignoreResponseError: true,
    }
  ).catch((err) => {
    // Network-level failure (Laravel is down, DNS issue, etc.)
    throw createError({ statusCode: 503, message: 'Authentication service unavailable.' })
  })

  // Forward validation errors from Laravel back to the browser
  if (!response || !('token' in response)) {
    throw createError({ statusCode: 401, message: 'Invalid credentials.' })
  }

  // Store the token in an HttpOnly cookie — JavaScript cannot read this
  // 'auth_token' is never accessible via document.cookie in the browser
  setCookie(event, 'auth_token', response.token, {
    httpOnly: true,                                    // JS cannot access
    secure:   process.env.NODE_ENV === 'production',   // HTTPS only in production
    sameSite: 'strict',                                // CSRF protection
    maxAge:   60 * 60 * 8,                             // 8 hours — matches SANCTUM_EXPIRATION
    path:     '/',
  })

  // Return only the non-sensitive user info to the browser
  // The token itself never leaves the server layer
  return {
    user: response.user,
    role: response.role,
  }
})