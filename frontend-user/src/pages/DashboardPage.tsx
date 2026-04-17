import React, { useState, useEffect } from 'react';
import { Layout, Card, Button, Input, Space, Typography, List, Tag, Empty, Divider, Avatar } from 'antd';
import { PlusOutlined, SearchOutlined, FileTextOutlined, MessageOutlined, SettingOutlined, UserOutlined, LogoutOutlined } from '@ant-design/icons';
import { useNavigate } from 'react-router-dom';
import { documentService } from '../services/document';
import type { Document } from '../services/document';
import { useAuth } from '../contexts/AuthContext';

const { Content, Sider } = Layout;
const { Title, Text, Paragraph } = Typography;
const { Search } = Input;

const DashboardPage: React.FC = () => {
  const [documents, setDocuments] = useState<Document[]>([]);
  const [loading, setLoading] = useState(false);
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    loadDocuments();
  }, []);

  const loadDocuments = async () => {
    setLoading(true);
    try {
      const docs = await documentService.getDocuments();
      setDocuments(docs);
    } catch (error) {
      console.error('加载文档失败:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleSearch = async (keyword: string) => {
    if (!keyword.trim()) {
      loadDocuments();
      return;
    }

    setLoading(true);
    try {
      const docs = await documentService.searchDocuments(keyword);
      setDocuments(docs);
    } catch (error) {
      console.error('搜索失败:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleCreateDocument = async () => {
    try {
      const newDoc = await documentService.createDocument({
        title: '新文档',
        content: '',
        tags: [],
      });
      navigate(`/documents/${newDoc.id}`);
    } catch (error) {
      console.error('创建文档失败:', error);
    }
  };

  const handleEditDocument = (doc: Document) => {
    navigate(`/documents/${doc.id}`);
  };

  return (
    <Layout style={{ minHeight: '100vh', background: '#f5f5f5' }}>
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
        <div style={{ padding: '32px 24px', borderBottom: '1px solid #f0f0f0' }}>
          <Title level={3} style={{ margin: 0, color: '#1890ff' }}>AI写作助手</Title>
          <Paragraph style={{ margin: '8px 0 0 0', color: '#666', fontSize: 14 }}>
            智能辅助写作，提升创作效率          </Paragraph>
        </div>
        
        <div style={{ padding: '24px' }}>
          <Space orientation="vertical" size="large" style={{ width: '100%' }}>
            <Button
              type="primary"
              icon={<PlusOutlined />}
              onClick={handleCreateDocument}
              style={{ width: '100%', height: 48, borderRadius: 12 }}
            >
              新建文档
            </Button>

            <div>
              <Text strong style={{ display: 'block', marginBottom: 12, color: '#333' }}>快捷访问</Text>
              <Space orientation="vertical" size="small" style={{ width: '100%' }}>
                <Button
                  type="default"
                  icon={<FileTextOutlined />}
                  onClick={() => navigate('/')}
                  style={{ width: '100%', justifyContent: 'flex-start', borderRadius: 8 }}
                >
                  我的文档
                </Button>
                <Button
                  type="default"
                  icon={<MessageOutlined />}
                  onClick={() => navigate('/chat')}
                  style={{ width: '100%', justifyContent: 'flex-start', borderRadius: 8 }}
                >
                  AI聊天
                </Button>
                <Button
                  type="default"
                  icon={<SettingOutlined />}
                  onClick={() => navigate('/settings')}
                  style={{ width: '100%', justifyContent: 'flex-start', borderRadius: 8 }}
                >
                  设置
                </Button>
              </Space>
            </div>

            <Divider style={{ margin: '24px 0' }} />

            <div style={{ marginTop: 'auto' }}>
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
          </Space>
        </div>
      </Sider>

      <Layout style={{ flex: 1, overflow: 'hidden' }}>
        <Content style={{ padding: '32px', overflow: 'auto' }}>
          <Space orientation="vertical" style={{ width: '100%' }} size="large">
            <Space orientation="horizontal" style={{ width: '100%', justifyContent: 'space-between', alignItems: 'center' }}>
              <div>
                <Title level={2} style={{ margin: 0 }}>我的文档</Title>
                <Text type="secondary">管理和编辑您的文档</Text>
              </div>
              <Search
                placeholder="搜索文档..."
                allowClear
                enterButton={<SearchOutlined />}
                style={{ width: 300, borderRadius: 8 }}
                onSearch={handleSearch}
                onChange={(e) => !e.target.value && loadDocuments()}
              />
            </Space>

            <Card
              style={{
                borderRadius: 16,
                boxShadow: '0 4px 16px rgba(0,0,0,0.08)',
                border: 'none',
              }}
            >
              <List
                loading={loading}
                dataSource={documents}
                renderItem={(doc) => (
                  <List.Item
                    key={doc.id}
                    actions={[
                      <Button
                        type="link"
                        onClick={() => handleEditDocument(doc)}
                      >
                        编辑
                      </Button>,
                    ]}
                  >
                    <List.Item.Meta
                      avatar={<Avatar icon={<FileTextOutlined />} style={{ backgroundColor: '#f0f0f0' }} />}
                      title={
                        <Text strong>{doc.title}</Text>
                      }
                      description={
                        <Space orientation="vertical" size="small">
                          <Text type="secondary" style={{ fontSize: 12 }}>
                            {new Date(doc.updated_at).toLocaleString()}
                          </Text>
                          <Space wrap>
                            {doc.tags.map((tag) => (
                              <Tag key={tag} color="blue" style={{ borderRadius: 4, fontSize: 12 }}>
                                {tag}
                              </Tag>
                            ))}
                          </Space>
                          <Text type="secondary" style={{ fontSize: 14, lineHeight: 1.4 }}>
                            {doc.content?.substring(0, 100)}...
                          </Text>
                        </Space>
                      }
                    />
                  </List.Item>
                )}
              />

              {documents.length === 0 && !loading && (
                <Empty
                  description={
                    <Text>暂无文档</Text>
                  }
                  style={{ padding: '48px 0' }}
                />
              )}
            </Card>
          </Space>
        </Content>
      </Layout>
    </Layout>
  );
};

export default DashboardPage;
