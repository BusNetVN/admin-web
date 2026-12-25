export interface Session {
  id: number
  created_at: string
  last_used_at: string | null
  expires_at: string
  user_agent: string | null
}
