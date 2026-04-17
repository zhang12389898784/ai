import { useState, useEffect, useCallback, useMemo } from 'react'
import { Table, Card, Input, Button, Tag, Space, Popconfirm, message, Badge } from 'antd'
import { SearchOutlined, ReloadOutlined, StopOutlined, CheckCircleOutlined } from '@ant-design/icons'
import type { ColumnsType } from 'antd/es/table'
import dayjs from 'dayjs'
import { adminService } from '../services/admin'
import type { AdminUser } from '../types'

export default function UserManagementPage() {
  const [users, setUsers] = useState<AdminUser[]>([])
  const [loading, setLoading] = useState(false)
  const [searchText, setSearchText] = useState('')
  const [pagination, setPagination] = useState({
    current: 1,
    pageSize: 10,
    total: 0,
  })

  const fetchUsers = useCallback(async () => {
    setLoading(true)
    try {
      const [usersData, count] = await Promise.all([
        adminService.getUsers({
          skip: (pagination.current - 1) * pagination.pageSize,
          limit: pagination.pageSize,
          search: searchText || undefined,
        }),
        adminService.getUserCount(searchText || undefined),
      ])
      setUsers(usersData)
      setPagination((prev) => ({ ...prev, total: count }))
    } catch (error) {
      console.error('Failed to fetch users:', error)
    } finally {
      setLoading(false)
    }
  }, [pagination.current, pagination.pageSize, searchText])

  useEffect(() => {
    fetchUsers()
  }, [fetchUsers])

  const handleToggleActive = useCallback(async (userId: string) => {
    try {
      await adminService.toggleUserActive(userId)
      message.success('操作成功')
      fetchUsers()
    } catch (error) {
      message.error('操作失败')
    }
  }, [fetchUsers])

  const handleTableChange = useCallback((newPagination: { current?: number; pageSize?: number }) => {
    setPagination((prev) => ({
      ...prev,
      current: newPagination.current || prev.current,
      pageSize: newPagination.pageSize || prev.pageSize,
    }))
  }, [])

  const handleSearch = useCallback(() => {
    setPagination((prev) => ({ ...prev, current: 1 }))
  }, [])

  const columns: ColumnsType<AdminUser> = useMemo(
    () => [
      {
        title: 'ID',
        dataIndex: 'id',
        key: 'id',
        width: 80,
        ellipsis: true,
      },
      {
        title: '用户名',
        dataIndex: 'username',
        key: 'username',
        width: 120,
      },
      {
        title: '邮箱',
        dataIndex: 'email',
        key: 'email',
        width: 200,
      },
      {
        title: '状态',
        dataIndex: 'is_active',
        key: 'is_active',
        width: 100,
        render: (is_active: boolean) => (
          <Badge
            status={is_active ? 'success' : 'error'}
            text={is_active ? '正常' : '已禁用'}
          />
        ),
      },
      {
        title: '超级管理员',
        dataIndex: 'is_superuser',
        key: 'is_superuser',
        width: 120,
        render: (is_superuser: boolean) =>
          is_superuser ? <Tag color="gold">是</Tag> : <Tag>否</Tag>,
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
        width: 120,
        render: (_, record) => (
          <Popconfirm
            title={record.is_active ? '确定要禁用该用户吗？' : '确定要启用该用户吗？'}
            onConfirm={() => handleToggleActive(record.id)}
          >
            <Button
              type="link"
              danger={record.is_active}
              icon={record.is_active ? <StopOutlined /> : <CheckCircleOutlined />}
            >
              {record.is_active ? '禁用' : '启用'}
            </Button>
          </Popconfirm>
        ),
      },
    ],
    [handleToggleActive]
  )

  return (
    <Card
      title="用户管理"
      extra={
        <Space>
          <Input
            placeholder="搜索用户名或邮箱"
            value={searchText}
            onChange={(e) => setSearchText(e.target.value)}
            onPressEnter={handleSearch}
            style={{ width: 200 }}
            prefix={<SearchOutlined />}
          />
          <Button type="primary" onClick={handleSearch}>
            搜索
          </Button>
          <Button icon={<ReloadOutlined />} onClick={fetchUsers}>
            刷新
          </Button>
        </Space>
      }
    >
      <Table
        columns={columns}
        dataSource={users}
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
