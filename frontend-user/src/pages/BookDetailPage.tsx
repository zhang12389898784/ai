import React, { useState, useEffect, useCallback } from 'react';
import { Layout, Button, Space, Typography, List, Modal, Input, message } from 'antd';
import { PlusOutlined, DeleteOutlined, FileTextOutlined, MessageOutlined, ShareAltOutlined } from '@ant-design/icons';
import { useParams } from 'react-router-dom';
import bookService, { type Book } from '../services/book';
import chapterService from '../services/chapter';
import shareService from '../services/share';

const { Content, Sider } = Layout;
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

const BookDetailPage: React.FC = () => {
  const [book, setBook] = useState<Book | null>(null);
  const [chapters, setChapters] = useState<Chapter[]>([]);
  const [loading, setLoading] = useState(false);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [newChapterTitle, setNewChapterTitle] = useState('');
  const [editingChapterId, setEditingChapterId] = useState<string | null>(null);
  const [editingChapterTitle, setEditingChapterTitle] = useState('');
  const [sharingBook, setSharingBook] = useState(false);
  const [sharingBookDescription, setSharingBookDescription] = useState('');
  const { bookId } = useParams<{ bookId: string }>();

  const loadData = useCallback(async () => {
    if (!bookId) return;
    
    setLoading(true);
    try {
      const [bookData, chaptersData] = await Promise.all([
        bookService.getBook(bookId),
        chapterService.getChapters(bookId)
      ]);
      setBook(bookData);
      setChapters(chaptersData);
    } catch (error) {
      console.error('加载数据失败:', error);
      message.error('加载失败');
    } finally {
      setLoading(false);
    }
  },[bookId])

  useEffect(() => {
    loadData();
  }, [bookId]);

  const handleCreateChapter = async () => {
    if (!newChapterTitle.trim() || !bookId) {
      message.warning('请输入章节标题');
      return;
    }

    try {
      await chapterService.createChapter(bookId, {
        title: newChapterTitle.trim(),
        content: ''
      });
      message.success('创建成功');
      setIsModalOpen(false);
      setNewChapterTitle('');
      loadData();
    } catch (error) {
      console.error('创建章节失败:', error);
      message.error('创建失败');
    }
  };

  const handleDeleteChapter = async (chapterId: string) => {
    try {
      await chapterService.deleteChapter(chapterId);
      message.success('删除成功');
      loadData();
    } catch (error) {
      console.error('删除章节失败:', error);
      message.error('删除失败');
    }
  };

  const handleEditChapter = (chapter: Chapter) => {
    setEditingChapterId(chapter.id);
    setEditingChapterTitle(chapter.title);
  };

  const handleSaveChapter = async () => {
    if (!editingChapterId || !editingChapterTitle.trim() || !bookId) {
      message.warning('请输入章节标题');
      return;
    }

    try {
      await chapterService.updateChapter(bookId, editingChapterId, {
        title: editingChapterTitle.trim(),
        content: ''
      });
      message.success('保存成功');
      setEditingChapterId(null);
      setEditingChapterTitle('');
      loadData();
    } catch (error) {
      console.error('保存章节失败:', error);
      message.error('保存失败');
    }
  };

  const handleShareBook = async () => {
    if (!bookId) return;

    try {
      await shareService.createShare({
        book_id: bookId,
        description: sharingBookDescription.trim()
      });

      message.success('分享成功');
      setSharingBook(false);
      setSharingBookDescription('');
      window.location.href = `/shares`;
    } catch (error) {
      console.error('分享失败:', error);
      message.error('分享失败');
    }
  };

  if (loading) {
    return <div>加载中...</div>;
  }

  if (!book) {
    return <div>书籍不存在</div>;
  }

  return (
    <Layout style={{ minHeight: '100vh' }}>
      <Sider
        width={260}
        style={{
          background: '#fff',
          boxShadow: '2px 0 8px rgba(0,0,0,0.06)',
          position: 'fixed',
          left: 0,
          top: 0,
          bottom: 0,
          zIndex: 10,
          overflow: 'auto'
        }}
      >
        <div style={{ padding: '24px 16px', borderBottom: '1px solid #f0f0f0' }}>
          <Space size="small">
            <div style={{ width: 32, height: 32, background: 'linear-gradient(135deg, #1890ff 0%, #096dd9 100%)', borderRadius: 8, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <FileTextOutlined style={{ color: '#fff', fontSize: 18 }} />
            </div>
            <Title level={4} style={{ margin: 0, fontSize: 18 }}>{book.title}</Title>
          </Space>
        </div>

        <div style={{ padding: '16px' }}>
          <Space orientation="vertical" size="small" style={{ width: '100%' }}>
            <Button
              type="primary"
              icon={<PlusOutlined />}
              onClick={() => setIsModalOpen(true)}
              style={{ width: '100%', justifyContent: 'flex-start', borderRadius: 8, height: 40 }}
            >
              新建章节
            </Button>
            <Button
              type="default"
              icon={<ShareAltOutlined />}
              onClick={() => {
                setSharingBook(true);
                setSharingBookDescription(book.title);
              }}
              style={{ width: '100%', justifyContent: 'flex-start', borderRadius: 8, height: 40, color: '#52c41a' }}
            >
              分享书籍
            </Button>
            <Button
              type="default"
              icon={<MessageOutlined />}
              onClick={() => {
                window.location.href = '/';
              }}
              style={{ width: '100%', justifyContent: 'flex-start', borderRadius: 8, height: 40 }}
            >
              返回对话
            </Button>
          </Space>
        </div>

        <div style={{ marginTop: '16px', padding: '0 16px' }}>
          <Text strong style={{ fontSize: 14, display: 'block', marginBottom: '8px' }}>章节列表</Text>
          <List
            size="small"
            dataSource={chapters}
            renderItem={(chapter) => (
              <List.Item
                actions={[
                  <Button type="link" onClick={() => handleEditChapter(chapter)}>编辑</Button>,
                  <DeleteOutlined key="delete" onClick={() => handleDeleteChapter(chapter.id)} />
                ]}
              >
                <List.Item.Meta
                  title={<a href={`/writing/books/${bookId}/chapters/${chapter.id}`}>{chapter.title}</a>}
                  description={`创建于 ${new Date(chapter.created_at).toLocaleString('zh-CN')}`}
                />
              </List.Item>
            )}
          />
        </div>
      </Sider>

      <Layout style={{ marginLeft: 260, minHeight: '100vh' }}>
        <Content style={{ padding: '24px' }}>
          <Title level={2}>{book.title}</Title>
          {book.description && <Text type="secondary">{book.description}</Text>}
          
          <div style={{ marginTop: 24 }}>
            <Title level={3}>章节 ({chapters.length})</Title>
            <List
              dataSource={chapters}
              renderItem={(chapter) => (
                <List.Item
                  actions={[
                    <Button type="link" onClick={() => handleEditChapter(chapter)}>编辑</Button>,
                    <DeleteOutlined key="delete" onClick={() => handleDeleteChapter(chapter.id)} />
                  ]}
                >
                  <List.Item.Meta
                    title={<a href={`/writing/books/${bookId}/chapters/${chapter.id}`}>{chapter.title}</a>}
                    description={`创建于 ${new Date(chapter.created_at).toLocaleString('zh-CN')}`}
                  />
                </List.Item>
              )}
            />
          </div>
        </Content>
      </Layout>

      <Modal
        title="新建章节"
        open={isModalOpen}
        onOk={handleCreateChapter}
        onCancel={() => setIsModalOpen(false)}
        okText="创建"
        cancelText="取消"
      >
        <div style={{ marginTop: 16 }}>
          <Text strong>章节标题</Text>
          <Input
            value={newChapterTitle}
            onChange={(e) => setNewChapterTitle(e.target.value)}
            placeholder="请输入章节标题"
            style={{ marginTop: 8 }}
          />
        </div>
      </Modal>

      <Modal
        title="编辑章节"
        open={editingChapterId !== null}
        onOk={handleSaveChapter}
        onCancel={() => {
          setEditingChapterId(null);
          setEditingChapterTitle('');
        }}
        okText="保存"
        cancelText="取消"
      >
        <div style={{ marginTop: 16 }}>
          <Text strong>章节标题</Text>
          <Input
            value={editingChapterTitle}
            onChange={(e) => setEditingChapterTitle(e.target.value)}
            placeholder="请输入章节标题"
            style={{ marginTop: 8 }}
          />
        </div>
      </Modal>

      <Modal
        title="分享书籍"
        open={sharingBook}
        onOk={handleShareBook}
        onCancel={() => {
          setSharingBook(false);
          setSharingBookDescription('');
        }}
        okText="分享"
        cancelText="取消"
      >
        <div style={{ marginTop: 16 }}>
          <Text strong>书籍标题</Text>
          <Input
            value={book.title}
            style={{ marginTop: 8 }}
            disabled
          />
        </div>
        <div style={{ marginTop: 16 }}>
          <Text strong>分享描述（可选）</Text>
          <Input.TextArea
            value={sharingBookDescription}
            onChange={(e) => setSharingBookDescription(e.target.value)}
            placeholder="请输入分享描述"
            rows={3}
            style={{ marginTop: 8 }}
          />
        </div>
      </Modal>
    </Layout>
  );
};

export default BookDetailPage;
