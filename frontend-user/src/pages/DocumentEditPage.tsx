import React, { useState, useEffect } from 'react';
import { Layout, Input, Button, Card, Select, message, Space, Spin, Typography, Divider, Avatar, Grid, Drawer } from 'antd';
import { ArrowLeftOutlined, SaveOutlined, ThunderboltOutlined, FileTextOutlined, MessageOutlined, UserOutlined, LogoutOutlined, SettingOutlined, MenuOutlined } from '@ant-design/icons';
import { useNavigate, useParams } from 'react-router-dom';
import { documentService } from '../services/document';
import type { Document } from '../services/document';
import { useAuth } from '../contexts/AuthContext';

const { Content, Sider } = Layout;
const { TextArea } = Input;
const { Option } = Select;
const { Title, Text, Paragraph } = Typography;
const { useBreakpoint } = Grid;

const DocumentEditPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { user, logout } = useAuth();

  const [document, setDocument] = useState<Document | null>(null);
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [loading, setLoading] = useState(false);
  const [aiLoading, setAiLoading] = useState(false);
  const [aiMode, setAiMode] = useState('generate');
  const [aiPrompt, setAiPrompt] = useState('');

  const screens = useBreakpoint();
  const isMobile = !screens.md;
  const [drawerVisible, setDrawerVisible] = useState(false);

  useEffect(() => {
    if (id) {
      loadDocument(id);
    }
  }, [id]);



  const loadDocument = async (docId: string) => {
    setLoading(true);
    try {
      const doc = await documentService.getDocument(docId);
      setDocument(doc);
      setTitle(doc.title);
      setContent(doc.content);
    } catch (error) {
      message.error('加载文档失败');
      navigate('/');
    } finally {
      setLoading(false);
    }
  };

  const handleSave = async () => {
    if (!id) return;

    setLoading(true);
    try {
      await documentService.updateDocument(id, {
        title,
        content,
      });
      message.success('保存成功');
      loadDocument(id);
    } catch (error) {
      message.error('保存失败');
    } finally {
      setLoading(false);
    }
  };

  const handleAIGenerate = async () => {
    if (!aiPrompt.trim()) {
      message.warning('请输入提示词');
      return;
    }

    setAiLoading(true);
    try {
      // 这里应该调用AI生成服务，暂时模拟
      setTimeout(() => {
        const aiResult = `这是AI生成的内容：${aiPrompt}\n\n根据您的需求，我生成了相关内容。您可以根据需要进行修改和调整。`;
        setContent(content + '\n\n' + aiResult);
        message.success('AI生成成功');
        setAiPrompt('');
        setAiLoading(false);
      }, 1000);
    } catch (error) {
      message.error('AI生成失败');
      setAiLoading(false);
    }
  };

  if (loading && !document) {
    return (
      <Layout style={{ minHeight: '100vh', background: '#f5f5f5' }}>
        <Content style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '100vh' }}>
          <Spin size="large" />
        </Content>
      </Layout>
    );
  }

  const siderContent = (
    <div style={{ display: 'flex', flexDirection: 'column', height: '100%' }}>
      <div style={{ padding: '24px 24px', borderBottom: '1px solid #f0f0f0' }}>
        <Title level={3} style={{ margin: 0, color: '#1890ff' }}>AI写作助手</Title>
        <Paragraph style={{ margin: '8px 0 0 0', color: '#666', fontSize: 14 }}>
          智能辅助写作，提升创作效率
        </Paragraph>
      </div>

      <div style={{ padding: '24px', flex: 1, display: 'flex', flexDirection: 'column' }}>
        <Space orientation="vertical" size="large" style={{ width: '100%' }}>
          <div>
            <Text strong style={{ display: 'block', marginBottom: 12, color: '#333' }}>AI功能</Text>
            <Space orientation="vertical" size="small" style={{ width: '100%' }}>
              <Button
                type="default"
                icon={<FileTextOutlined />}
                onClick={() => { setAiMode('generate'); if (isMobile) setDrawerVisible(false); }}
                style={{ width: '100%', justifyContent: 'flex-start', borderRadius: 8 }}
              >
                生成文本
              </Button>
              <Button
                type="default"
                icon={<MessageOutlined />}
                onClick={() => { setAiMode('continue'); if (isMobile) setDrawerVisible(false); }}
                style={{ width: '100%', justifyContent: 'flex-start', borderRadius: 8 }}
              >
                续写内容
              </Button>
              <Button
                type="default"
                icon={<SettingOutlined />}
                onClick={() => navigate('/settings')}
                style={{ width: '100%', justifyContent: 'flex-start', borderRadius: 8 }}
              >
                AI配置
              </Button>
            </Space>
          </div>
        </Space>

        <div style={{ marginTop: 'auto' }}>
          <Divider style={{ margin: '24px 0' }} />
          <Space orientation="horizontal" style={{ width: '100%', justifyContent: 'space-between', alignItems: 'center' }}>
            <Space orientation="horizontal" style={{ alignItems: 'center' }}>
              <Avatar icon={<UserOutlined />} style={{ backgroundColor: '#1890ff' }} />
              <div>
                <Text strong>{user?.username}</Text>
                <Text type="secondary" style={{ display: 'block', fontSize: 12 }}>
                  {user?.role === 'admin' ? '管理员' : '用户'}
                </Text>
              </div>
            </Space>
            <Button type="text" icon={<LogoutOutlined />} onClick={logout} />
          </Space>
        </div>
      </div>
    </div>
  );

  return (
    <Layout style={{ minHeight: '100vh', background: '#f5f5f5' }}>
      {!isMobile ? (
        <Sider
          width={280}
          style={{
            background: '#fff',
            boxShadow: '2px 0 8px rgba(0,0,0,0.08)',
            borderRadius: '0 24px 24px 0',
            marginRight: 24,
            overflow: 'hidden',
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

      <Layout style={{ flex: 1, overflow: 'hidden' }}>
        <Content style={{ padding: isMobile ? '16px' : '32px', overflow: 'auto' }}>
          <Space orientation="vertical" style={{ width: '100%' }} size={isMobile ? 'middle' : 'large'}>
            <Space orientation="horizontal" style={{ width: '100%', justifyContent: 'space-between', alignItems: 'center' }}>
              <Space orientation="horizontal" style={{ alignItems: 'center' }}>
                  {isMobile && (
                    <Button
                      type="text"
                      icon={<MenuOutlined />}
                      onClick={() => setDrawerVisible(true)}
                      style={{ marginRight: 8 }}
                    />
                  )}
                  <Button
                    type="text"
                    icon={<ArrowLeftOutlined />}
                    onClick={() => navigate('/')}
                  >
                    {!isMobile && "返回"}
                  </Button>
                  <Text strong style={{ fontSize: isMobile ? 14 : 16, maxWidth: isMobile ? 120 : 'auto' }} ellipsis>
                    {document?.title || '新文档'}
                  </Text>
                </Space>
              <Button
                type="primary"
                icon={<SaveOutlined />}
                onClick={handleSave}
                loading={loading}
                style={{ borderRadius: 8 }}
              >
                保存
              </Button>
            </Space>

            <Card
              style={{
                borderRadius: 16,
                boxShadow: '0 4px 16px rgba(0,0,0,0.08)',
                border: 'none',
                marginBottom: isMobile ? 16 : 24,
              }}
              bodyStyle={{ padding: isMobile ? '16px' : '24px' }}
            >
              <Space orientation="vertical" style={{ width: '100%' }} size={isMobile ? 'middle' : 'large'}>
                <Input
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="请输入文档标题"
                  size="large"
                  style={{ fontSize: isMobile ? 18 : 20, fontWeight: 'bold', borderRadius: 8 }}
                />

                <TextArea
                  value={content}
                  onChange={(e) => setContent(e.target.value)}
                  placeholder="请输入文档内容，或使用AI辅助生成..."
                  style={{ minHeight: isMobile ? 300 : 400, borderRadius: 8, fontSize: 14, lineHeight: 1.6 }}
                  autoSize={{ minRows: isMobile ? 10 : 15, maxRows: 50 }}
                />
              </Space>
            </Card>

            <Card
              title="AI写作助手"
              style={{
                borderRadius: 16,
                boxShadow: '0 4px 16px rgba(0,0,0,0.08)',
                border: 'none',
              }}
              bodyStyle={{ padding: isMobile ? '16px' : '24px' }}
            >
              <Space orientation="vertical" style={{ width: '100%' }} size="large">
                <div>
                  <Text strong style={{ display: 'block', marginBottom: 8, color: '#333' }}>AI模式</Text>
                  <Select
                    value={aiMode}
                    onChange={setAiMode}
                    style={{ width: '100%', borderRadius: 8 }}
                  >
                    <Option value="generate">生成文本</Option>
                    <Option value="continue">续写内容</Option>
                    <Option value="rewrite">改写文本</Option>
                    <Option value="polish">润色文本</Option>
                    <Option value="expand">扩写内容</Option>
                  </Select>
                </div>

                <div>
                  <Text strong style={{ display: 'block', marginBottom: 8, color: '#333' }}>提示词</Text>
                  <TextArea
                    value={aiPrompt}
                    onChange={(e) => setAiPrompt(e.target.value)}
                    placeholder="请输入您的写作需求，例如：写一篇关于人工智能的文章..."
                    rows={4}
                    style={{ borderRadius: 8 }}
                  />
                </div>

                <Button
                  type="primary"
                  icon={<ThunderboltOutlined />}
                  onClick={handleAIGenerate}
                  loading={aiLoading}
                  size="large"
                  style={{ width: '100%', height: 48, borderRadius: 8 }}
                >
                  AI生成
                </Button>

                <Divider style={{ margin: '16px 0' }} />

                <div>
                  <Text strong style={{ display: 'block', marginBottom: 12, color: '#333' }}>使用说明</Text>
                  <Space orientation="vertical" size="small">
                    <div><Text strong>生成文本</Text>：根据提示词生成新内容</div>
                    <div><Text strong>续写内容</Text>：在现有内容基础上继续写作</div>
                    <div><Text strong>改写文本</Text>：保持原意，改善表达方式</div>
                    <div><Text strong>润色文本</Text>：修正语法错误，优化表达</div>
                    <div><Text strong>扩写内容</Text>：增加细节和说明</div>
                  </Space>
                </div>
              </Space>
            </Card>
          </Space>
        </Content>
      </Layout>
    </Layout>
  );
};

export default DocumentEditPage;
