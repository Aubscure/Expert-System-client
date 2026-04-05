// app/types/admin.types.ts
export interface Expert {
  id: number
  name: string
  email: string
  is_active: boolean
  questionnaires_count: number
  created_at: string
}

export interface Invitation {
  id: number
  email: string | null
  token: string
  status: 'pending' | 'used' | 'expired'
  expires_at: string
  used_at: string | null
  created_by: string
  created_at: string
  registration_url?: string  // only on create response
}

export interface SeverityDistribution {
  label: string
  count: number
  color_hex: string | null
}

export interface AdminStats {
  total_sessions_started: number
  total_sessions_completed: number
  total_registered_experts: number
  active_experts: number
  severity_distribution: SeverityDistribution[]
}