// server/routes/api/auth/logout.post.ts

import { defineEventHandler, getCookie, deleteCookie, createError } from 'h3'

export default defineEventHandler(async (event) => {
  const token = getCookie(event, 'auth_token')
  const config = useRuntimeConfig()

  if (token) {
    // Tell Laravel to revoke the token — best-effort, proceed even if it fails
    await $fetch(`${config.laravelApiUrl}/admin/logout`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${token}` },
      ignoreResponseError: true,
    }).catch(() => {
      // Log but do not block the logout — always clear the cookie
      console.warn('Laravel token revocation failed during logout.')
    })
  }

  // Clear the auth cookie regardless of Laravel's response
  deleteCookie(event, 'auth_token', {
    httpOnly: true,
    secure:   process.env.NODE_ENV === 'production',
    sameSite: 'strict',
    path:     '/',
  })

  return { message: 'Logged out.' }
})