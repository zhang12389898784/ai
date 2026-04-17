import { useState, useEffect, useCallback, useMemo } from 'react'
import { Table, Card, Button, Space, Popconfirm, message, Tag, Select } from 'antd'
import { CheckOutlined, CloseOutlined, DeleteOutlined, ReloadOutlined } from '@ant-design/icons'
import type { ColumnsType } from 'antd/es/table'
import dayjs from 'dayjs'
import { adminService } from '../services/admin'
import type { AdminShareResponse } from '../types'

export default function ShareManagementPage() {
  const [shares, setShares] = useState<AdminShareResponse[]>([])
  const [loading, setLoading] = useState(false)
  const [statusFilter, setStatusFilter] = useState<string | undefined>(undefined)
  const [pagination, setPagination] = useState({
    current: 1,
    pageSize: 10,
    total: 0,
  })
  const [counts, setCounts] = useState({
    total: 0,
    pending: 0,
    approved: 0,
    rejected: 0,
  })

  const fetchShares = useCallback(async () => {
    setLoading(true)
    try {
      const [sharesData, countData] = await Promise.all([
        adminService.getShares({
          skip: (pagination.current - 1) * pagination.pageSize,
          limit: pagination.pageSize,
          status: statusFilter,
        }),
        adminService.getShareCount(),
      ])
      setShares(sharesData)
      setCounts(countData)
      setPagination((prev) => ({
        ...prev,
        total: statusFilter
          ? countData[statusFilter as keyof typeof countData] || 0
          : countData.total,
      }))
    } catch (error) {
      console.error('Failed to fetch shares:', error)
    } finally {
      setLoading(false)
    }
  }, [pagination.current, pagination.pageSize, statusFilter])

  useEffect(() => {
    fetchShares()
  }, [fetchShares])

  const handleApprove = useCallback(
    async (shareId: string) => {
      try {
        await adminService.updateShareStatus(shareId, { status: 'approved' })
        message.success('已通过')
        fetchShares()
      } catch (error) {
        message.error('操作失败')
      }
    },
    [fetchShares]
  )

  const handleReject = useCallback(
    async (shareId: string) => {
      try {
        await adminService.updateShareStatus(shareId, { status: 'rejected' })
        message.success('已拒绝')
        fetchShares()
      } catch (error) {
        message.error('操作失败')
      }
    },
    [fetchShares]
  )

  const handleDelete = useCallback(
    async (shareId: string) => {
      try {
        await adminService.deleteShare(shareId)
        message.success('删除成功')
        fetchShares()
      } catch (error) {
        message.error('删除失败')
      }
    },
    [fetchShares]
  )

  const handleTableChange = useCallback((newPagination: { current?: number; pageSize?: number }) => {
    setPagination((prev) => ({
      ...prev,
      current: newPagination.current || prev.current,
      pageSize: newPagination.pageSize || prev.pageSize,
    }))
  }, [])

  const statusColors: Record<string, string> = useMemo(
    () => ({
      pending: 'orange',
      approved: 'green',
      rejected: 'red',
    }),
    []
  )

  const statusTexts: Record<string, string> = useMemo(
    () => ({
      pending: '待审核',
      approved: '已通过',
      rejected: '已拒绝',
    }),
    []
  )

  const columns: ColumnsType<AdminShareResponse> = useMemo(
    () => [
      {
        title: 'ID',
        dataIndex: 'id',
        key: 'id',
        width: 80,
        ellipsis: true,
      },
      {
        title: '书籍',
        dataIndex: 'book_title',
        key: 'book_title',
        width: 200,
        ellipsis: true,
      },
      {
        title: '分享者',
        dataIndex: 'username',
        key: 'username',
        width: 120,
      },
      {
        title: '状态',
        dataIndex: 'status',
        key: 'status',
        width: 100,
        render: (status: string) => (
          <Tag color={statusColors[status]}>{statusTexts[status]}</Tag>
        ),
      },
      {
        title: '创建时间',
        dataIndex: 'created_at',
        key: 'created_at',
        width: 180,
        render: (date: string) => dayjs(date).format('YYYY-MM-DD HH:mm:ss'),
      },
      {
        title: '操作',
        key: 'action',
        width: 200,
        render: (_, record) => (
          <Space>
            {record.status === 'pending' && (
              <>
                <Popconfirm
                  title="确定要通过该分享申请吗？"
                  onConfirm={() => handleApprove(record.id)}
                >
                  <Button type="link" icon={<CheckOutlined />} style={{ color: '#52c41a' }}>
                    通过
                  </Button>
                </Popconfirm>
                <Popconfirm
                  title="确定要拒绝该分享申请吗？"
                  onConfirm={() => handleReject(record.id)}
                >
                  <Button type="link" danger icon={<CloseOutlined />}>
                    拒绝
                  </Button>
                </Popconfirm>
              </>
            )}
            <Popconfirm
              title="确定要删除该分享记录吗？"
              onConfirm={() => handleDelete(record.id)}
            >
              <Button type="link" danger icon={<DeleteOutlined />}>
                删除
              </Button>
            </Popconfirm>
          </Space>
        ),
      },
    ],
    [handleApprove, handleReject, handleDelete, statusColors, statusTexts]
  )

  return (
    <Card
      title="分享管理"
      extra={
        <Space>
          <Select
            placeholder="状态筛选"
            allowClear
            style={{ width: 120 }}
            value={statusFilter}
            onChange={(value) => {
              setStatusFilter(value)
              setPagination((prev) => ({ ...prev, current: 1 }))
            }}
            options={[
              { label: `全部 (${counts.total})`, value: undefined },
              { label: `待审核 (${counts.pending})`, value: 'pending' },
              { label: `已通过 (${counts.approved})`, value: 'approved' },
              { label: `已拒绝 (${counts.rejected})`, value: 'rejected' },
            ]}
          />
          <Button icon={<ReloadOutlined />} onClick={fetchShares}>
            刷新
          </Button>
        </Space>
      }
    >
      <Table
        columns={columns}
        dataSource={shares}
        rowKey="id"
        loading={loading}
        pagination={{
          ...pagination,
          showSizeChanger: true,
          showQuickJumper: true,
          showTotal: (total) => `共 ${total} 条记录`,
        }}
        onChange={handleTableChange}
      />
    </Card>
  )
}
