import { useState, useEffect, useCallback, useMemo } from 'react'
import { Table, Card, Select, Button, Tag } from 'antd'
import { ReloadOutlined } from '@ant-design/icons'
import type { ColumnsType } from 'antd/es/table'
import dayjs from 'dayjs'
import { adminService } from '../services/admin'
import type { AdminLogResponse, AdminLogAction, AdminLogTargetType } from '../types'

export default function LogPage() {
  const [logs, setLogs] = useState<AdminLogResponse[]>([])
  const [loading, setLoading] = useState(false)
  const [actionFilter, setActionFilter] = useState<AdminLogAction | undefined>()
  const [targetTypeFilter, setTargetTypeFilter] = useState<AdminLogTargetType | undefined>()
  const [pagination, setPagination] = useState({
    current: 1,
    pageSize: 20,
    total: 0,
  })

  const fetchLogs = useCallback(async () => {
    setLoading(true)
    try {
      const [logsData, count] = await Promise.all([
        adminService.getLogs({
          skip: (pagination.current - 1) * pagination.pageSize,
          limit: pagination.pageSize,
          action: actionFilter,
          target_type: targetTypeFilter,
        }),
        adminService.getLogCount({
          action: actionFilter,
          target_type: targetTypeFilter,
        }),
      ])
      setLogs(logsData)
      setPagination((prev) => ({ ...prev, total: count }))
    } catch (error) {
      console.error('Failed to fetch logs:', error)
    } finally {
      setLoading(false)
    }
  }, [pagination.current, pagination.pageSize, actionFilter, targetTypeFilter])

  useEffect(() => {
    fetchLogs()
  }, [fetchLogs])

  const handleTableChange = useCallback((newPagination: { current?: number; pageSize?: number }) => {
    setPagination((prev) => ({
      ...prev,
      current: newPagination.current || prev.current,
      pageSize: newPagination.pageSize || prev.pageSize,
    }))
  }, [])

  const actionColors: Record<string, string> = useMemo(
    () => ({
      user_create: 'green',
      user_update: 'blue',
      user_delete: 'red',
      user_toggle_active: 'orange',
      book_view: 'cyan',
      book_delete: 'red',
      share_approve: 'green',
      share_reject: 'orange',
      share_delete: 'red',
      system_config: 'purple',
    }),
    []
  )

  const actionTexts: Record<string, string> = useMemo(
    () => ({
      user_create: '创建用户',
      user_update: '更新用户',
      user_delete: '删除用户',
      user_toggle_active: '切换用户状态',
      book_view: '查看书籍',
      book_delete: '删除书籍',
      share_approve: '通过分享',
      share_reject: '拒绝分享',
      share_delete: '删除分享',
      system_config: '系统配置',
    }),
    []
  )

  const targetTypeTexts: Record<string, string> = useMemo(
    () => ({
      user: '用户',
      book: '书籍',
      share: '分享',
      system: '系统',
    }),
    []
  )

  const columns: ColumnsType<AdminLogResponse> = useMemo(
    () => [
      {
        title: 'ID',
        dataIndex: 'id',
        key: 'id',
        width: 80,
        ellipsis: true,
      },
      {
        title: '操作人',
        dataIndex: 'admin_username',
        key: 'admin_username',
        width: 120,
      },
      {
        title: '操作类型',
        dataIndex: 'action',
        key: 'action',
        width: 120,
        render: (action: string) => (
          <Tag color={actionColors[action]}>{actionTexts[action] || action}</Tag>
        ),
      },
      {
        title: '目标类型',
        dataIndex: 'target_type',
        key: 'target_type',
        width: 100,
        render: (type: string) => targetTypeTexts[type] || type,
      },
      {
        title: '目标ID',
        dataIndex: 'target_id',
        key: 'target_id',
        width: 80,
        render: (text: string) => text || '-',
      },
      {
        title: '详情',
        dataIndex: 'details',
        key: 'details',
        ellipsis: true,
        render: (text: string) => text || '-',
      },
      {
        title: 'IP地址',
        dataIndex: 'ip_address',
        key: 'ip_address',
        width: 140,
        render: (text: string) => text || '-',
      },
      {
        title: '时间',
        dataIndex: 'created_at',
        key: 'created_at',
        width: 180,
        render: (date: string) => dayjs(date).format('YYYY-MM-DD HH:mm:ss'),
      },
    ],
    [actionColors, actionTexts, targetTypeTexts]
  )

  return (
    <Card
      title="操作日志"
      extra={
        <div style={{ display: 'flex', gap: 8 }}>
          <Select
            placeholder="操作类型"
            allowClear
            style={{ width: 140 }}
            value={actionFilter}
            onChange={(value) => {
              setActionFilter(value)
              setPagination((prev) => ({ ...prev, current: 1 }))
            }}
            options={Object.entries(actionTexts).map(([key, label]) => ({
              label,
              value: key,
            }))}
          />
          <Select
            placeholder="目标类型"
            allowClear
            style={{ width: 100 }}
            value={targetTypeFilter}
            onChange={(value) => {
              setTargetTypeFilter(value)
              setPagination((prev) => ({ ...prev, current: 1 }))
            }}
            options={Object.entries(targetTypeTexts).map(([key, label]) => ({
              label,
              value: key,
            }))}
          />
          <Button icon={<ReloadOutlined />} onClick={fetchLogs}>
            刷新
          </Button>
        </div>
      }
    >
      <Table
        columns={columns}
        dataSource={logs}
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
