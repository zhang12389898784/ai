import React, { useState, useEffect, useCallback } from 'react';
import { Layout, List, Button, Space, Typography, Card, Empty, Spin, Tabs, Tag, message } from 'antd';
import { BellOutlined, CheckCircleOutlined, DeleteOutlined, MailOutlined, NotificationOutlined } from '@ant-design/icons';
import { useNavigate } from 'react-router-dom';
import { notificationService, type Notification } from '../services/notification';

const { Content } = Layout;
const { Title, Text } = Typography;

const NotificationsPage: React.FC = () => {
  const navigate = useNavigate();
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [loading, setLoading] = useState(false);
  const [activeTab, setActiveTab] = useState('all');
  const [refreshing, setRefreshing] = useState(false);

  const loadNotifications = useCallback(async (unreadOnly = false) => {
    setLoading(true);
    try {
      const notifs = await notificationService.getNotifications(0, 100, unreadOnly);
      setNotifications(notifs);
    } catch (error) {
      console.error('加载通知失败:', error);
      message.error('加载通知失败');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadNotifications(activeTab === 'unread');
  }, [activeTab, loadNotifications]);

  const handleRefresh = async () => {
    setRefreshing(true);
    await loadNotifications(activeTab === 'unread');
    setRefreshing(false);
  };

  const handleMarkAsRead = async (id: string) => {
    try {
      await notificationService.markAsRead(id);
      message.success('已标记为已读');
      loadNotifications(activeTab === 'unread');
    } catch (error) {
      message.error('操作失败');
    }
  };

  const handleMarkAllRead = async () => {
    try {
      await notificationService.markAllAsRead();
      message.success('已全部标记为已读');
      loadNotifications(activeTab === 'unread');
    } catch (error) {
      message.error('操作失败');
    }
  };

  const handleDelete = async (id: string) => {
    try {
      await notificationService.deleteNotification(id);
      message.success('通知已删除');
      loadNotifications(activeTab === 'unread');
    } catch (error) {
      message.error('删除失败');
    }
  };

  const getNotificationTypeTag = (type: string) => {
    const typeMap: Record<string, { color: string; text: string }> = {
      share_approved: { color: 'green', text: '分享通过' },
      share_rejected: { color: 'red', text: '分享被拒' },
      book_deleted: { color: 'orange', text: '作品删除' },
      user_disabled: { color: 'purple', text: '账号状态' },
      system_announcement: { color: 'blue', text: '系统公告' },
    };
    const config = typeMap[type] || { color: 'default', text: type };
    return <Tag color={config.color}>{config.text}</Tag>;
  };

  const unreadCount = notifications.filter(n => !n.is_read).length;

  return (
    <Layout style={{ minHeight: '100vh', background: '#f5f5f7' }}>
      <Content style={{ padding: '24px 32px', maxWidth: 900, margin: '0 auto', width: '100%' }}>
        <Card
          style={{
            borderRadius: 16,
            boxShadow: '0 4px 16px rgba(0, 0, 0, 0.08)',
            minHeight: 'calc(100vh - 48px)'
          }}
        >
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 24 }}>
            <Space size="middle">
              <div style={{
                width: 48,
                height: 48,
                background: 'linear-gradient(135deg, #1890ff 0%, #096dd9 100%)',
                borderRadius: 12,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center'
              }}>
                <BellOutlined style={{ color: '#fff', fontSize: 24 }} />
              </div>
              <div>
                <Title level={3} style={{ margin: 0 }}>通知中心</Title>
                <Text type="secondary">查看所有通知和系统公告</Text>
              </div>
            </Space>
            <Space>
              <Button icon={<CheckCircleOutlined />} onClick={handleMarkAllRead} disabled={unreadCount === 0}>
                全部已读
              </Button>
              <Button icon={<NotificationOutlined />} onClick={handleRefresh} loading={refreshing}>
                刷新
              </Button>
            </Space>
          </div>

          <Tabs
            activeKey={activeTab}
            onChange={setActiveTab}
            items={[
              {
                key: 'all',
                label: `全部通知`,
              },
              {
                key: 'unread',
                label: `未读通知${unreadCount > 0 ? ` (${unreadCount})` : ''}`,
              },
            ]}
          />

          <Spin spinning={loading}>
            {notifications.length === 0 ? (
              <Empty
                image={Empty.PRESENTED_IMAGE_SIMPLE}
                description="暂无通知"
                style={{ padding: '40px 0' }}
              />
            ) : (
              <List
                dataSource={notifications}
                renderItem={(item) => (
                  <List.Item
                    style={{
                      background: item.is_read ? 'transparent' : '#f0f4ff',
                      borderRadius: 12,
                      padding: '16px 20px',
                      marginBottom: 8,
                      border: '1px solid #f0f0f0',
                      transition: 'all 0.3s ease'
                    }}
                    actions={[
                      !item.is_read && (
                        <Button
                          key="read"
                          type="link"
                          size="small"
                          icon={<CheckCircleOutlined />}
                          onClick={() => handleMarkAsRead(item.id)}
                        >
                          已读
                        </Button>
                      ),
                      <Button
                        key="delete"
                        type="link"
                        size="small"
                        danger
                        icon={<DeleteOutlined />}
                        onClick={() => handleDelete(item.id)}
                      >
                        删除
                      </Button>
                    ].filter(Boolean)}
                  >
                    <List.Item.Meta
                      avatar={
                        <div style={{
                          width: 40,
                          height: 40,
                          background: item.type === 'system_announcement' ? '#1890ff' : '#52c41a',
                          borderRadius: 10,
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center'
                        }}>
                          {item.type === 'system_announcement' ? (
                            <MailOutlined style={{ color: '#fff', fontSize: 18 }} />
                          ) : (
                            <CheckCircleOutlined style={{ color: '#fff', fontSize: 18 }} />
                          )}
                        </div>
                      }
                      title={
                        <Space>
                          <Text strong>{item.title}</Text>
                          {getNotificationTypeTag(item.type)}
                          {!item.is_read && (
                            <Tag color="blue">新</Tag>
                          )}
                        </Space>
                      }
                      description={
                        <div>
                          <Text style={{ display: 'block', marginBottom: 4 }}>{item.content}</Text>
                          <Text type="secondary" style={{ fontSize: 12 }}>
                            {new Date(item.created_at).toLocaleString('zh-CN')}
                          </Text>
                        </div>
                      }
                    />
                  </List.Item>
                )}
              />
            )}
          </Spin>
        </Card>
      </Content>
    </Layout>
  );
};

export default NotificationsPage;