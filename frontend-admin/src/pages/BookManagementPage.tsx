import { useState, useEffect, useCallback, useMemo } from 'react'
import { Table, Card, Input, Button, Space, Popconfirm, message, Modal, Descriptions } from 'antd'
import { SearchOutlined, ReloadOutlined, DeleteOutlined, EyeOutlined } from '@ant-design/icons'
import type { ColumnsType } from 'antd/es/table'
import dayjs from 'dayjs'
import { adminService } from '../services/admin'
import type { AdminBookResponse } from '../types'

export default function BookManagementPage() {
  const [books, setBooks] = useState<AdminBookResponse[]>([])
  const [loading, setLoading] = useState(false)
  const [searchText, setSearchText] = useState('')
  const [pagination, setPagination] = useState({
    current: 1,
    pageSize: 10,
    total: 0,
  })
  const [detailModal, setDetailModal] = useState<{
    visible: boolean
    book: AdminBookResponse | null
  }>({ visible: false, book: null })

  const fetchBooks = useCallback(async () => {
    setLoading(true)
    try {
      const [booksData, count] = await Promise.all([
        adminService.getBooks({
          skip: (pagination.current - 1) * pagination.pageSize,
          limit: pagination.pageSize,
          search: searchText || undefined,
        }),
        adminService.getBookCount(searchText || undefined),
      ])
      setBooks(booksData)
      setPagination((prev) => ({ ...prev, total: count }))
    } catch (error) {
      console.error('Failed to fetch books:', error)
    } finally {
      setLoading(false)
    }
  }, [pagination.current, pagination.pageSize, searchText])

  useEffect(() => {
    fetchBooks()
  }, [fetchBooks])

  const handleDelete = useCallback(
    async (bookId: string) => {
      try {
        await adminService.deleteBook(bookId)
        message.success('删除成功')
        fetchBooks()
      } catch (error) {
        message.error('删除失败')
      }
    },
    [fetchBooks]
  )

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

  const showDetail = useCallback(async (bookId: string) => {
    try {
      const book = await adminService.getBook(bookId)
      setDetailModal({ visible: true, book })
    } catch (error) {
      message.error('获取详情失败')
    }
  }, [])

  const columns: ColumnsType<AdminBookResponse> = useMemo(
    () => [
      {
        title: 'ID',
        dataIndex: 'id',
        key: 'id',
        width: 80,
        ellipsis: true,
      },
      {
        title: '书名',
        dataIndex: 'title',
        key: 'title',
        width: 200,
        ellipsis: true,
      },
      {
        title: '描述',
        dataIndex: 'description',
        key: 'description',
        width: 250,
        ellipsis: true,
        render: (text: string) => text || '-',
      },
      {
        title: '作者',
        dataIndex: 'username',
        key: 'username',
        width: 120,
        render: (text: string) => text || '-',
      },
      {
        title: '章节数',
        dataIndex: 'chapter_count',
        key: 'chapter_count',
        width: 80,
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
        width: 150,
        render: (_, record) => (
          <Space>
            <Button
              type="link"
              icon={<EyeOutlined />}
              onClick={() => showDetail(record.id)}
            >
              详情
            </Button>
            <Popconfirm
              title="确定要删除该书籍吗？删除后将同时删除所有章节和相关分享。"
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
    [handleDelete, showDetail]
  )

  return (
    <>
      <Card
        title="书籍管理"
        extra={
          <Space>
            <Input
              placeholder="搜索书名"
              value={searchText}
              onChange={(e) => setSearchText(e.target.value)}
              onPressEnter={handleSearch}
              style={{ width: 200 }}
              prefix={<SearchOutlined />}
            />
            <Button type="primary" onClick={handleSearch}>
              搜索
            </Button>
            <Button icon={<ReloadOutlined />} onClick={fetchBooks}>
              刷新
            </Button>
          </Space>
        }
      >
        <Table
          columns={columns}
          dataSource={books}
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

      <Modal
        title="书籍详情"
        open={detailModal.visible}
        onCancel={() => setDetailModal({ visible: false, book: null })}
        footer={null}
        width={600}
      >
        {detailModal.book && (
          <Descriptions column={1} bordered>
            <Descriptions.Item label="ID">{detailModal.book.id}</Descriptions.Item>
            <Descriptions.Item label="书名">{detailModal.book.title}</Descriptions.Item>
            <Descriptions.Item label="描述">
              {detailModal.book.description || '-'}
            </Descriptions.Item>
            <Descriptions.Item label="作者">
              {detailModal.book.username || '-'}
            </Descriptions.Item>
            <Descriptions.Item label="章节数">
              {detailModal.book.chapter_count}
            </Descriptions.Item>
            <Descriptions.Item label="创建时间">
              {dayjs(detailModal.book.created_at).format('YYYY-MM-DD HH:mm:ss')}
            </Descriptions.Item>
            <Descriptions.Item label="更新时间">
              {dayjs(detailModal.book.updated_at).format('YYYY-MM-DD HH:mm:ss')}
            </Descriptions.Item>
          </Descriptions>
        )}
      </Modal>
    </>
  )
}
