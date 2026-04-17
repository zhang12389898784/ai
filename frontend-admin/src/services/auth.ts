import api from './api'
import type { LoginResponse, AdminUser } from '../types'

export const authService = {
  async login(username: string, password: string): Promise<LoginResponse> {
    const params = new URLSearchParams()
    params.append('username', username)
    params.append('password', password)

    const response = await api.post<LoginResponse>('/api/auth/login', params.toString(), {
      headers: {
        'Content-Type': 'application/x-www-form-urlencoded',
      },
    })
    return response.data
  },

  async getCurrentUser(): Promise<AdminUser> {
    const response = await api.get<AdminUser>('/api/admin/me')
    return response.data
  },

  async logout(): Promise<void> {
    localStorage.removeItem('admin_token')
    localStorage.removeItem('admin_user')
  },

  isAuthenticated(): boolean {
    return !!localStorage.getItem('admin_token')
  },

  getStoredUser(): AdminUser | null {
    const user = localStorage.getItem('admin_user')
    return user ? JSON.parse(user) : null
  },
}
