import React, { useState, useEffect } from 'react';
import { Layout, Button, Space, Typography, Modal, Input, message, Tag, Card, Switch, Divider } from 'antd';
import { SaveOutlined, EditOutlined, FileTextOutlined, MessageOutlined, BulbOutlined, EyeOutlined } from '@ant-design/icons';
import ReactMarkdown from 'react-markdown';
import bookService, { type Book } from '../services/book';
import chapterService, { type Chapter } from '../services/chapter';

const { Content, Sider } = Layout;
const { Title, Text, Paragraph } = Typography;
const { TextArea } = Input;

const ChapterEditPage: React.FC = () => {
  const [book, setBook] = useState<Book | null>(null);
  const [chapter, setChapter] = useState<Chapter | null>(null);
  const [content, setContent] = useState('');
  const [loading, setLoading] = useState(false);
  const [isAiModalOpen, setIsAiModalOpen] = useState(false);
  const [aiPrompt, setAiPrompt] = useState('');
  const [aiOperation, setAiOperation] = useState<'generate' | 'polish' | 'continue'>('generate');
  const [isEditing, setIsEditing] = useState(false);
  const pathParts = window.location.pathname.split('/');
  const bookId = pathParts[pathParts.length - 3];
  const chapterId = pathParts[pathParts.length - 1];

  const loadData = async () => {
    if (!bookId || !chapterId) return;

    setLoading(true);
    try {
      const [bookData, chapterData] = await Promise.all([
        bookService.getBook(bookId),
        chapterService.getChapter(bookId, chapterId)
      ]);
      setBook(bookData);
      setChapter(chapterData);
      setContent(chapterData.content || '');
      setAiPrompt(chapterData.title)
    } catch (error) {
      console.error('加载数据失败:', error);
      message.error('加载失败');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, [bookId, chapterId]);

  const handleSave = async () => {
    if (!bookId || !chapterId) return;

    try {
      await chapterService.updateChapter(bookId, chapterId, {
        title: chapter?.title || '',
        content: content
      });
      message.success('保存成功');
    } catch (error) {
      console.error('保存失败:', error);
      message.error('保存失败');
    }
  };

  const handleAiOperationStream = async () => {
    if (!bookId || !chapterId) return;
    setIsAiModalOpen(false)
    setContent('');

    try {
      let fullContent = '';

      switch (aiOperation) {
        case 'generate':
          await chapterService.generateContentStream(bookId, chapterId, aiPrompt, (chunk) => {
            setContent(prev => {
              const newContent = prev + chunk;
              fullContent = newContent;
              return newContent;
            });
          });
          break;
        case 'polish':
          await chapterService.polishContentStream(bookId, chapterId, aiPrompt, (chunk) => {
            setContent(prev => {
              const newContent = prev + chunk;
              fullContent = newContent;
              return newContent;
            });
          });
          break;
        case 'continue':
          await chapterService.continueContentStream(bookId, chapterId, aiPrompt, (chunk) => {
            setContent(prev => {
              const newContent = prev + chunk;
              fullContent = newContent;
              return newContent;
            });
          });
          break;
      }

      const resultChapter = await chapterService.getChapter(bookId, chapterId);
      setChapter(resultChapter);
      setContent(resultChapter.content || '');
      message.success('AI 处理成功');
      setIsAiModalOpen(false);
      setAiPrompt('');
    } catch (error) {
      console.error('AI 处理失败:', error);
      message.error('AI 处理失败');
    } finally {
    }
  };

  if (loading) {
    return <div>加载中...</div>;
  }

  if (!book || !chapter) {
    return <div>数据不存在</div>;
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
            <div style={{ width: 32, height: 32, background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)', borderRadius: 8, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <FileTextOutlined style={{ color: '#fff', fontSize: 18 }} />
            </div>
            <div>
              <Title level={4} style={{ margin: 0, fontSize: 16 }}>{book.title}</Title>
              <Text type="secondary" style={{ fontSize: 12 }}>章节编辑</Text>
            </div>
          </Space>
        </div>

        <div style={{ padding: '16px' }}>
          <Space orientation="vertical" size="small" style={{ width: '100%' }}>
            <Button
              type="primary"
              icon={<SaveOutlined />}
              onClick={handleSave}
              style={{ width: '100%', justifyContent: 'flex-start', borderRadius: 8, height: 40 }}
            >
              保存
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
          <Text strong style={{ fontSize: 14, display: 'block', marginBottom: '8px' }}>AI 功能</Text>
          <Space orientation="vertical" size="small" style={{ width: '100%' }}>
            <Button
              type="default"
              icon={<BulbOutlined />}
              onClick={() => {
                setAiOperation('generate');
                setIsAiModalOpen(true);
              }}
              style={{ width: '100%', justifyContent: 'flex-start', borderRadius: 8, height: 40 }}
            >
              生成章节
            </Button>
            <Button
              type="default"
              icon={<EditOutlined />}
              onClick={() => {
                setAiOperation('polish');
                setIsAiModalOpen(true);
              }}
              style={{ width: '100%', justifyContent: 'flex-start', borderRadius: 8, height: 40 }}
            >
              润色内容
            </Button>
            <Button
              type="default"
              icon={<EditOutlined />}
              onClick={() => {
                setAiOperation('continue');
                setIsAiModalOpen(true);
              }}
              style={{ width: '100%', justifyContent: 'flex-start', borderRadius: 8, height: 40 }}
            >
              续写内容
            </Button>
          </Space>
        </div>

        <div style={{ marginTop: '16px', padding: '0 16px' }}>
          <Text strong style={{ fontSize: 14, display: 'block', marginBottom: '8px' }}>章节信息</Text>
          <div style={{ padding: '8px', background: '#f5f5f5', borderRadius: 6 }}>
            <Text strong style={{ fontSize: 13 }}>标题：</Text>
            <Text type="secondary" style={{ fontSize: 12, display: 'block' }}>{chapter.title}</Text>
            <Text strong style={{ fontSize: 13 }}>创建时间：</Text>
            <Text type="secondary" style={{ fontSize: 12, display: 'block' }}>
              {new Date(chapter.created_at).toLocaleString('zh-CN')}
            </Text>
          </div>
        </div>
      </Sider>

      <Layout style={{ marginLeft: 260, minHeight: '100vh' }}>
        <Content style={{ padding: '24px', maxWidth: '800px' }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
            <Title level={2}>{chapter.title}</Title>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <span>{isEditing ? '编辑模式' : '预览模式'}</span>
              <Switch
                checked={isEditing}
                onChange={(checked) => setIsEditing(checked)}
                checkedChildren={<EditOutlined />}
                unCheckedChildren={<EyeOutlined />}
              />
            </div>
          </div>
          <Tag color="blue">字数：{content.length}</Tag>

          <div style={{ marginTop: 24 }}>
            <Card
              style={{
                maxWidth: '90%',
                boxShadow: '0 2px 8px rgba(0,0,0,0.06)',
              }}
            >
              {isEditing ? (
                <TextArea
                  value={content}
                  onChange={(e) => setContent(e.target.value)}
                  placeholder="请输入章节内容..."
                  autoSize={{ minRows: 15, maxRows: 50 }}
                  style={{
                    fontSize: 16,
                    lineHeight: 1.8,
                    padding: '16px',
                    border: '1px solid #d9d9d9',
                    borderRadius: 8
                  }}
                />
              ) : (
                <div style={{
                  fontSize: 16,
                  lineHeight: 1.8,
                  whiteSpace: 'pre-wrap'
                }}>
                  <ReactMarkdown>
                    {content || '暂无内容'}
                  </ReactMarkdown>
                </div>
              )}
            </Card>
          </div>
        </Content>
      </Layout>

      <Modal
        title={`AI ${aiOperation === 'generate' ? '生成' : aiOperation === 'polish' ? '润色' : '续写'}`}
        open={isAiModalOpen}
        onOk={handleAiOperationStream}
        onCancel={() => setIsAiModalOpen(false)}
        okText="开始"
        cancelText="取消"
        confirmLoading={loading}
      >
        <div style={{ marginTop: 16 }}>
          <Paragraph strong>提示词（可选）</Paragraph>
          <TextArea
            value={aiPrompt}
            onChange={(e) => setAiPrompt(e.target.value)}
            placeholder="输入提示词，例如：生成一段关于春天的描写"
            rows={4}
            style={{ marginTop: 8 }}
          />
        </div>
        <div style={{ marginTop: 16 }}>
          <Text type="secondary" style={{ fontSize: 12 }}>
            {aiOperation === 'generate' && 'AI 将根据提示词生成新的章节内容'}
            {aiOperation === 'polish' && 'AI 将润色当前章节内容，使其更优美'}
            {aiOperation === 'continue' && 'AI 将续写当前章节内容'}
          </Text>
        </div>
      </Modal>
    </Layout>
  );
};

export default ChapterEditPage;
