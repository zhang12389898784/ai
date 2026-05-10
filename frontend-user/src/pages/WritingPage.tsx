import React, { useState, useEffect } from 'react';
import { Layout, Button, Space, Typography, List, Card, Modal, Input, message, Grid, Drawer } from 'antd';
import { PlusOutlined, EditOutlined, DeleteOutlined, MessageOutlined, FileTextOutlined, ArrowLeftOutlined, MenuOutlined } from '@ant-design/icons';
import { useAuth } from '../contexts/AuthContext';
import bookService, { type Book }from '../services/book';

const { Content, Sider } = Layout;
const { Title, Text } = Typography;
const { TextArea } = Input;
const { useBreakpoint } = Grid;

const WritingPage: React.FC = () => {
  const [books, setBooks] = useState<Book[]>([]);
  const [loading, setLoading] = useState(false);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [newBookTitle, setNewBookTitle] = useState('');
  const [newBookDescription, setNewBookDescription] = useState('');
  const [editingBookId, setEditingBookId] = useState<string | null>(null);
  const [editingTitle, setEditingTitle] = useState('');
  const [editingDescription, setEditingDescription] = useState('');

  const screens = useBreakpoint();
  const isMobile = !screens.md;
  const [drawerVisible, setDrawerVisible] = useState(false);

  const loadBooks = async () => {
    setLoading(true);
    try {
      const books = await bookService.getBooks();
      setBooks(books);
    } catch (error) {
      console.error('加载书籍失败:', error);
      message.error('加载书籍失败');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadBooks();
  }, []);

  const handleCreateBook = async () => {
    if (!newBookTitle.trim()) {
      message.warning('请输入书名');
      return;
    }

    try {
      await bookService.createBook({
        title: newBookTitle.trim(),
        description: newBookDescription.trim()
      });
      message.success('创建成功');
      setIsModalOpen(false);
      setNewBookTitle('');
      setNewBookDescription('');
      loadBooks();
    } catch (error) {
      console.error('创建书籍失败:', error);
      message.error('创建书籍失败');
    }
  };

  const handleDeleteBook = async (bookId: string) => {
    try {
      await bookService.deleteBook(bookId);
      message.success('删除成功');
      loadBooks();
    } catch (error) {
      console.error('删除书籍失败:', error);
      message.error('删除失败');
    }
  };

  const handleEditBook = (book: Book) => {
    setEditingBookId(book.id);
    setEditingTitle(book.title);
    setEditingDescription(book.description || '');
  };

  const handleSaveBook = async () => {
    if (!editingBookId || !editingTitle.trim()) {
      message.warning('请输入书名');
      return;
    }

    try {
      await bookService.updateBook(editingBookId, {
        title: editingTitle.trim(),
        description: editingDescription.trim()
      });
      message.success('保存成功');
      setEditingBookId(null);
      setEditingTitle('');
      setEditingDescription('');
      loadBooks();
    } catch (error) {
      console.error('保存书籍失败:', error);
      message.error('保存失败');
    }
  };

  const siderContent = (
    <div style={{ display: 'flex', flexDirection: 'column', height: '100%' }}>
      <div style={{ padding: '24px 16px', borderBottom: '1px solid #f0f0f0' }}>
        <Space size="small">
          <div style={{ width: 32, height: 32, background: 'linear-gradient(135deg, #1890ff 0%, #096dd9 100%)', borderRadius: 8, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <FileTextOutlined style={{ color: '#fff', fontSize: 18 }} />
          </div>
          <Title level={4} style={{ margin: 0, fontSize: 18 }}>我的写作</Title>
        </Space>
      </div>

      <div style={{ padding: '16px' }}>
        <Space orientation="vertical" size="small" style={{ width: '100%' }}>
          <Button
            type="primary"
            icon={<PlusOutlined />}
            onClick={() => { setIsModalOpen(true); if (isMobile) setDrawerVisible(false); }}
            style={{ 
              width: '100%', 
              justifyContent: 'flex-start', 
              borderRadius: 12, 
              height: 44,
              background: 'linear-gradient(135deg, #1890ff 0%, #096dd9 100%)',
              border: 'none',
              boxShadow: '0 4px 12px rgba(24, 144, 255, 0.4)',
              fontWeight: 500,
              fontSize: 14
            }}
          >
            新建书籍
          </Button>
          <Button
            type="text"
            icon={<ArrowLeftOutlined />}
            onClick={() => window.location.href = '/'}
            style={{ 
              width: '100%', 
              justifyContent: 'flex-start', 
              borderRadius: 12, 
              height: 44,
              fontWeight: 500,
              fontSize: 14,
              color: '#595959',
              transition: 'all 0.3s ease'
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.background = '#f5f5f5';
              e.currentTarget.style.color = '#1890ff';
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.background = 'transparent';
              e.currentTarget.style.color = '#595959';
            }}
          >
            返回对话
          </Button>
        </Space>
      </div>

      <div style={{ marginTop: '16px', padding: '0 16px', flex: 1, overflow: 'auto' }}>
        <Text strong style={{ fontSize: 14, display: 'block', marginBottom: '8px' }}>我的书籍</Text>
        {loading ? (
          <Typography style={{ fontSize: 12 }}>加载中...</Typography>
        ) : (
          <List
            size="small"
            dataSource={books}
            renderItem={(book) => (
              <List.Item
                actions={[
                  <EditOutlined key="edit" onClick={() => handleEditBook(book)} />,
                  <DeleteOutlined key="delete" onClick={() => handleDeleteBook(book.id)} />
                ]}
              >
                <List.Item.Meta
                  title={<a href={`/writing/books/${book.id}`}>{book.title}</a>}
                  description={book.description || '暂无描述'}
                />
              </List.Item>
            )}
          />
        )}
      </div>
    </div>
  );

  return (
    <Layout style={{ minHeight: '100vh' }}>
      {!isMobile ? (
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
          {siderContent}
        </Sider>
      ) : (
        <Drawer
          placement="left"
          closable={false}
          onClose={() => setDrawerVisible(false)}
          open={drawerVisible}
          bodyStyle={{ padding: 0 }}
          width={280}
        >
          {siderContent}
        </Drawer>
      )}

      <Layout style={{ marginLeft: isMobile ? 0 : 260, minHeight: '100vh' }}>
        <Content style={{ padding: isMobile ? '16px' : '24px' }}>
          <Space align="center" style={{ marginBottom: 16 }}>
            {isMobile && (
              <Button
                type="text"
                icon={<MenuOutlined />}
                onClick={() => setDrawerVisible(true)}
                style={{ fontSize: '18px' }}
              />
            )}
            <Title level={isMobile ? 3 : 2} style={{ margin: 0 }}>我的书籍</Title>
          </Space>
          <div style={{ marginBottom: 24 }}>
            <Text type="secondary">在这里管理您的书籍和章节</Text>
          </div>
        </Content>
      </Layout>

      <Modal
        title="新建书籍"
        open={isModalOpen}
        onOk={handleCreateBook}
        onCancel={() => setIsModalOpen(false)}
        okText="创建"
        cancelText="取消"
      >
        <div style={{ marginTop: 16 }}>
          <Text strong>书名</Text>
          <Input
            value={newBookTitle}
            onChange={(e) => setNewBookTitle(e.target.value)}
            placeholder="请输入书名"
            style={{ marginTop: 8 }}
          />
        </div>
        <div style={{ marginTop: 16 }}>
          <Text strong>描述（可选）</Text>
          <TextArea
            value={newBookDescription}
            onChange={(e) => setNewBookDescription(e.target.value)}
            placeholder="请输入书籍描述"
            rows={3}
            style={{ marginTop: 8 }}
          />
        </div>
      </Modal>

      <Modal
        title="编辑书籍"
        open={editingBookId !== null}
        onOk={handleSaveBook}
        onCancel={() => {
          setEditingBookId(null);
          setEditingTitle('');
          setEditingDescription('');
        }}
        okText="保存"
        cancelText="取消"
      >
        <div style={{ marginTop: 16 }}>
          <Text strong>书名</Text>
          <Input
            value={editingTitle}
            onChange={(e) => setEditingTitle(e.target.value)}
            placeholder="请输入书名"
            style={{ marginTop: 8 }}
          />
        </div>
        <div style={{ marginTop: 16 }}>
          <Text strong>描述（可选）</Text>
          <TextArea
            value={editingDescription}
            onChange={(e) => setEditingDescription(e.target.value)}
            placeholder="请输入书籍描述"
            rows={3}
            style={{ marginTop: 8 }}
          />
        </div>
      </Modal>
    </Layout>
  );
};

export default WritingPage;
