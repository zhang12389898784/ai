import React, { useState, useEffect, useCallback } from 'react';
import { Layout, Button, Typography, List, message, Skeleton } from 'antd';
import { ArrowLeftOutlined, LeftOutlined, RightOutlined } from '@ant-design/icons';
import { useParams } from 'react-router-dom';
import shareService, { type Chapter } from '../services/share';
import bookService, { type Book } from '../services/book';

const { Content } = Layout;
const { Title, Text, Paragraph } = Typography;

const PublicChapterReadPage: React.FC = () => {
  const { bookId, chapterId } = useParams<{ bookId: string; chapterId: string }>();
  const [book, setBook] = useState<Book | null>(null);
  const [chapter, setChapter] = useState<Chapter | null>(null);
  const [chapters, setChapters] = useState<Chapter[]>([]);
  const [loading, setLoading] = useState(false);
  const [chapterLoading, setChapterLoading] = useState(false);

  const loadChapter = useCallback(async () => {
    if (!bookId || !chapterId) return;

    setChapterLoading(true);
    try {
      const chapterData = await shareService.getPublicChapter(bookId, chapterId);
      setChapter(chapterData);
    } catch (error) {
      console.error('加载章节内容失败:', error);
      message.error('加载章节内容失败');
    } finally {
      setChapterLoading(false);
    }
  }, [bookId, chapterId]);

  useEffect(() => {
    if (!bookId) return;

    setLoading(true);
    Promise.all([
      bookService.getPublicBook(bookId),
      shareService.getPublicChapters(bookId)
    ])
      .then(([bookData, chaptersData]) => {
        setBook(bookData);
        setChapters(chaptersData);
      })
      .catch((error) => {
        console.error('加载数据失败:', error);
        message.error('加载失败或书籍不存在');
      })
      .finally(() => {
        setLoading(false);
      });
  }, [bookId]);

  useEffect(() => {
    loadChapter();
  }, [loadChapter]);

  const currentIndex = chapters.findIndex(c => c.id === chapterId);
  const prevChapter = currentIndex > 0 ? chapters[currentIndex - 1] : null;
  const nextChapter = currentIndex < chapters.length - 1 ? chapters[currentIndex + 1] : null;

  if (loading) {
    return (
      <Layout style={{ minHeight: '100vh', background: '#f0f2f5' }}>
        <Content style={{ padding: '24px' }}>
          <div style={{ maxWidth: 900, margin: '0 auto', textAlign: 'center', padding: '48px' }}>
            <Skeleton active paragraph={{ rows: 10 }} />
          </div>
        </Content>
      </Layout>
    );
  }

  if (!book) {
    return (
      <Layout style={{ minHeight: '100vh', background: '#f0f2f5' }}>
        <Content style={{ padding: '24px' }}>
          <div style={{ maxWidth: 900, margin: '0 auto', textAlign: 'center', padding: '48px' }}>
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
        <div style={{ maxWidth: 900, margin: '0 auto' }}>
          <Button
            icon={<ArrowLeftOutlined />}
            onClick={() => window.history.back()}
            style={{ marginBottom: 24 }}
          >
            返回书籍
          </Button>

          <div style={{
            background: '#fff',
            borderRadius: 16,
            padding: 40,
            boxShadow: '0 4px 16px rgba(0,0,0,0.08)',
            marginBottom: 24
          }}>
            <div style={{ textAlign: 'center', marginBottom: 32 }}>
              <Title level={2} style={{ marginBottom: 8 }}>{book.title}</Title>
              <Text type="secondary">
                {book.description && <span>{book.description} • </span>}
                by {book.user_id.substring(0, 8)}...
              </Text>
            </div>

            {chapterLoading ? (
              <Skeleton active paragraph={{ rows: 15 }} />
            ) : chapter ? (
              <>
                <div style={{ textAlign: 'center', marginBottom: 32 }}>
                  <Title level={3} style={{ color: '#333' }}>{chapter.title}</Title>
                </div>

                <div style={{
                  fontSize: 16,
                  lineHeight: 1.8,
                  color: '#333',
                  textAlign: 'justify',
                  whiteSpace: 'pre-wrap'
                }}>
                  {chapter.content ? (
                    <Paragraph style={{ fontSize: 16, lineHeight: 1.8 }}>
                      {chapter.content}
                    </Paragraph>
                  ) : (
                    <Text type="secondary">暂无内容</Text>
                  )}
                </div>

                <div style={{
                  marginTop: 48,
                  paddingTop: 24,
                  borderTop: '1px solid #f0f0f0',
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center'
                }}>
                  {prevChapter ? (
                    <Button
                      icon={<LeftOutlined />}
                      onClick={() => {
                        window.location.href = `/public/books/${bookId}/chapters/${prevChapter.id}`;
                      }}
                    >
                      上一章: {prevChapter.title}
                    </Button>
                  ) : (
                    <div />
                  )}

                  {nextChapter ? (
                    <Button
                      icon={<RightOutlined />}
                      onClick={() => {
                        window.location.href = `/public/books/${bookId}/chapters/${nextChapter.id}`;
                      }}
                    >
                      下一章: {nextChapter.title}
                    </Button>
                  ) : (
                    <div />
                  )}
                </div>
              </>
            ) : (
              <Text type="secondary">章节不存在</Text>
            )}
          </div>

          <div style={{
            background: '#fff',
            borderRadius: 16,
            padding: 24,
            boxShadow: '0 4px 16px rgba(0,0,0,0.08)'
          }}>
            <Title level={4} style={{ marginBottom: 16 }}>章节目录</Title>
            <List
              dataSource={chapters}
              renderItem={(item, index) => (
                <List.Item
                  style={{
                    cursor: 'pointer',
                    backgroundColor: item.id === chapterId ? '#f0f5ff' : 'transparent',
                    borderRadius: 8,
                    padding: '12px 16px'
                  }}
                  onClick={() => {
                    window.location.href = `/public/books/${bookId}/chapters/${item.id}`;
                  }}
                >
                  <List.Item.Meta
                    title={
                      <Text strong style={{ color: item.id === chapterId ? '#1890ff' : '#333' }}>
                        第{index + 1}章: {item.title}
                      </Text>
                    }
                    description={
                      <Text type="secondary" style={{ fontSize: 12 }}>
                        创建于 {new Date(item.created_at).toLocaleString('zh-CN')}
                      </Text>
                    }
                  />
                </List.Item>
              )}
            />
          </div>
        </div>
      </Content>
    </Layout>
  );
};

export default PublicChapterReadPage;