export interface LoginRequest {
  username: string
  password: string
}

export interface LoginResponse {
  access_token: string
  token_type: string
  user: AdminUser
}

export interface AdminUser {
  id: string
  username: string
  email: string
  is_active: boolean
  is_superuser: boolean
  created_at: string
  updated_at: string
}

export interface DashboardStats {
  users: {
    total: number
    active: number
    today_new: number
  }
  content: {
    total_books: number
    total_chapters: number
    total_shares: number
    today_shares: number
  }
  ai: {
    total_calls: number
    today_calls: number
  }
}

export interface TrendDataPoint {
  date: string
  count: number
}

export interface UserTrendResponse {
  data: TrendDataPoint[]
}

export interface ContentTrendResponse {
  books: TrendDataPoint[]
  chapters: TrendDataPoint[]
  shares: TrendDataPoint[]
}

export interface AdminBookResponse {
  id: string
  title: string
  description?: string
  user_id: string
  username?: string
  chapter_count: number
  created_at: string
  updated_at: string
}

export interface AdminShareResponse {
  id: string
  book_id: string
  book_title: string
  user_id: string
  username: string
  status: 'pending' | 'approved' | 'rejected'
  created_at: string
  updated_at: string
}

export interface ShareStatusUpdate {
  status: 'approved' | 'rejected'
}

export type AdminLogAction =
  | 'user_create'
  | 'user_update'
  | 'user_delete'
  | 'user_toggle_active'
  | 'book_view'
  | 'book_delete'
  | 'share_approve'
  | 'share_reject'
  | 'share_delete'
  | 'system_config'

export type AdminLogTargetType = 'user' | 'book' | 'share' | 'system'

export interface AdminLogResponse {
  id: string
  admin_id: string
  admin_username: string
  action: AdminLogAction
  target_type: AdminLogTargetType
  target_id?: string
  details?: string
  ip_address?: string
  created_at: string
}
