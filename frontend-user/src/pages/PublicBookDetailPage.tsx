import React, { useState, useEffect, useCallback } from 'react';
import { Layout, Button, Typography, List, Avatar, message } from 'antd';
import { FileTextOutlined, ArrowLeftOutlined, UserOutlined } from '@ant-design/icons';
import { useParams } from 'react-router-dom';
import bookService, { type Book } from '../services/book';
import shareService from '../services/share';

const { Content } = Layout;
const { Title, Text } = Typography;

interface Chapter {
  id: string;
  title: string;
  content?: string;
  book_id: string;
  user_id: string;
  order: number;
  created_at: string;
  updated_at: string;
}

const PublicBookDetailPage: React.FC = () => {
  const [book, setBook] = useState<Book | null>(null);
  const [chapters, setChapters] = useState<Chapter[]>([]);
  const [loading, setLoading] = useState(false);
  const { bookId } = useParams<{ bookId: string }>();

  const loadData = useCallback(async () => {
    if (!bookId) return;

    setLoading(true);
    try {
      const [bookData, chaptersData] = await Promise.all([
        bookService.getPublicBook(bookId),
        shareService.getPublicChapters(bookId)
      ]);
      setBook(bookData);
      setChapters(chaptersData);
    } catch (error) {
      console.error('加载数据失败:', error);
      message.error('加载失败或书籍不存在');
    } finally {
      setLoading(false);
    }
  }, [bookId])

  useEffect(() => {
    loadData();
  }, [bookId]);

  if (loading) {
    return (
      <Layout style={{ minHeight: '100vh', background: '#f0f2f5' }}>
        <Content style={{ padding: '24px' }}>
          <div style={{ maxWidth: 800, margin: '0 auto', textAlign: 'center', padding: '48px' }}>
            <Text type="secondary">加载中...</Text>
          </div>
        </Content>
      </Layout>
    );
  }

  if (!book) {
    return (
      <Layout style={{ minHeight: '100vh', background: '#f0f2f5' }}>
        <Content style={{ padding: '24px' }}>
          <div style={{ maxWidth: 800, margin: '0 auto', textAlign: 'center', padding: '48px' }}>
            <Title level={4}>书籍不存在或已被删除</Title>
            <Button
              type="primary"
              icon={<ArrowLeftOutlined />}
              onClick={() => window.history.back()}
              style={{ marginTop: 16 }}
            >
              返回上一页
            </Button>
          </div>
        </Content>
      </Layout>
    );
  }

  return (
    <Layout style={{ minHeight: '100vh', background: '#f0f2f5' }}>
      <Content style={{ padding: '24px' }}>
        <div style={{ maxWidth: 800, margin: '0 auto' }}>
          <Button
            icon={<ArrowLeftOutlined />}
            onClick={() => window.history.back()}
            style={{ marginBottom: 24 }}
          >
            返回
          </Button>

          <div style={{
            background: '#fff',
            borderRadius: 16,
            padding: 32,
            boxShadow: '0 4px 16px rgba(0,0,0,0.08)',
            marginBottom: 24
          }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 20, marginBottom: 24 }}>
              <Avatar
                icon={<FileTextOutlined />}
                style={{
                  background: 'linear-gradient(135deg, #1890ff 0%, #096dd9 100%)',
                  width: 64,
                  height: 64,
                  fontSize: 28
                }}
              />
              <div style={{ flex: 1 }}>
                <Title level={2} style={{ marginBottom: 8 }}>{book.title}</Title>
                {book.description && (
                  <Text type="secondary" style={{ fontSize: 16 }}>{book.description}</Text>
                )}
              </div>
            </div>

            <div style={{
              borderTop: '1px solid #f0f0f0',
              paddingTop: 20,
              display: 'flex',
              alignItems: 'center',
              gap: 24
            }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <Avatar icon={<UserOutlined />} style={{ background: '#d9d9d9' }} />
                <Text type="secondary" style={{ fontSize: 14 }}>
                  用户 {book.user_id.substring(0, 8)}...
                </Text>
              </div>
              <Text type="secondary" style={{ fontSize: 14 }}>
                创建于 {new Date(book.created_at).toLocaleString('zh-CN')}
              </Text>
            </div>
          </div>

          <div style={{
            background: '#fff',
            borderRadius: 16,
            padding: 32,
            boxShadow: '0 4px 16px rgba(0,0,0,0.08)'
          }}>
            <Title level={4} style={{ marginBottom: 24 }}>章节目录</Title>
            {chapters.length === 0 ? (
              <Text type="secondary">暂无章节</Text>
            ) : (
              <List
                dataSource={chapters}
                renderItem={(chapter, index) => (
                  <List.Item
                    style={{
                      padding: '12px 16px',
                      cursor: 'pointer',
                      borderRadius: 8,
                      transition: 'background 0.2s'
                    }}
                    onClick={() => {
                      window.location.href = `/public/books/${bookId}/chapters/${chapter.id}`;
                    }}
                  >
                    <List.Item.Meta
                      title={
                        <Text strong style={{ color: '#333' }}>
                          第{index + 1}章: {chapter.title}
                        </Text>
                      }
                      description={
                        <Text type="secondary" style={{ fontSize: 12 }}>
                          创建于 {new Date(chapter.created_at).toLocaleString('zh-CN')}
                        </Text>
                      }
                    />
                  </List.Item>
                )}
              />
            )}
          </div>
        </div>
      </Content>
    </Layout>
  );
};

export default PublicBookDetailPage;