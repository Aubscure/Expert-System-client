// app/types/auth.types.ts
export interface AuthUser {
  id: number
  name: string
  role: 'admin' | 'expert'
}

export interface LoginPayload {
  email: string
  password: string
  role: 'admin' | 'expert'
}

export interface RegisterPayload {
  token: string
  name: string
  email: string
  password: string
  password_confirmation: string
}

export interface InvitationValidation {
  valid: boolean
  email: string | null
}