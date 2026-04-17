import api from './api'
import type {
  DashboardStats,
  UserTrendResponse,
  ContentTrendResponse,
  AdminUser,
  AdminBookResponse,
  AdminShareResponse,
  AdminLogResponse,
  ShareStatusUpdate,
} from '../types'

export const adminService = {
  async getDashboardStats(): Promise<DashboardStats> {
    const response = await api.get<DashboardStats>('/api/admin/stats/dashboard')
    return response.data
  },

  async getUserTrend(days: number = 7): Promise<UserTrendResponse> {
    const response = await api.get<UserTrendResponse>('/api/admin/stats/users/trend', {
      params: { days },
    })
    return response.data
  },

  async getContentTrend(days: number = 7): Promise<ContentTrendResponse> {
    const response = await api.get<ContentTrendResponse>('/api/admin/stats/content/trend', {
      params: { days },
    })
    return response.data
  },

  async getUsers(params: {
    skip?: number
    limit?: number
    search?: string
    is_active?: boolean
  }): Promise<AdminUser[]> {
    const response = await api.get<AdminUser[]>('/api/admin/users', { params })
    return response.data
  },

  async getUserCount(search?: string): Promise<number> {
    const response = await api.get<{ count: number }>('/api/admin/users/count', {
      params: { search },
    })
    return response.data.count
  },

  async toggleUserActive(userId: string): Promise<AdminUser> {
    const response = await api.put<AdminUser>(`/api/admin/users/${userId}/toggle-active`)
    return response.data
  },

  async getBooks(params: {
    skip?: number
    limit?: number
    search?: string
  }): Promise<AdminBookResponse[]> {
    const response = await api.get<AdminBookResponse[]>('/api/admin/books', { params })
    return response.data
  },

  async getBookCount(search?: string): Promise<number> {
    const response = await api.get<{ count: number }>('/api/admin/books/count', {
      params: { search },
    })
    return response.data.count
  },

  async getBook(bookId: string): Promise<AdminBookResponse> {
    const response = await api.get<AdminBookResponse>(`/api/admin/books/${bookId}`)
    return response.data
  },

  async deleteBook(bookId: string): Promise<void> {
    await api.delete(`/api/admin/books/${bookId}`)
  },

  async getShares(params: {
    skip?: number
    limit?: number
    status?: string
  }): Promise<AdminShareResponse[]> {
    const response = await api.get<AdminShareResponse[]>('/api/admin/shares', { params })
    return response.data
  },

  async getShareCount(): Promise<{
    total: number
    pending: number
    approved: number
    rejected: number
  }> {
    const response = await api.get('/api/admin/shares/count')
    return response.data
  },

  async updateShareStatus(shareId: string, data: ShareStatusUpdate): Promise<AdminShareResponse> {
    const response = await api.put<AdminShareResponse>(
      `/api/admin/shares/${shareId}/status`,
      data
    )
    return response.data
  },

  async deleteShare(shareId: string): Promise<void> {
    await api.delete(`/api/admin/shares/${shareId}`)
  },

  async getLogs(params: {
    skip?: number
    limit?: number
    action?: string
    target_type?: string
    admin_id?: string
  }): Promise<AdminLogResponse[]> {
    const response = await api.get<AdminLogResponse[]>('/api/admin/logs', { params })
    return response.data
  },

  async getLogCount(params?: {
    action?: string
    target_type?: string
    admin_id?: string
  }): Promise<number> {
    const response = await api.get<{ count: number }>('/api/admin/logs/count', { params })
    return response.data.count
  },
}
