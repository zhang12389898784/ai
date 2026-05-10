import React from 'react';
import {
  Layout,
  Button,
  Space,
  Typography,
  List,
  Input,
  Avatar,
  Badge,
  Popover,
  List as AntdList,
  Empty,
  Tag,
  Dropdown,
  Drawer,
  Grid,
} from 'antd';
import {
  MessageOutlined,
  BellOutlined,
  PlusCircleOutlined,
  BookOutlined,
  CompassOutlined,
  CheckCircleOutlined,
  EditOutlined,
  DeleteOutlined,
  MoreOutlined,
  LogoutOutlined,
  SettingOutlined,
  MenuOutlined,
} from '@ant-design/icons';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';
import type { Conversation } from '../../services/conversation';
import type { Notification } from '../../services/notification';

const { Sider } = Layout;
const { Title, Text } = Typography;
const { useBreakpoint } = Grid;

interface ChatSiderProps {
  conversations: Conversation[];
  currentConversationId: string | null;
  loading: boolean;
  editingId: string | null;
  editingTitle: string;
  notifications: Notification[];
  unreadCount: number;
  onConversationSelect: (conv: Conversation) => void;
  onCreateConversation: () => void;
  onUpdateTitle: (convId: string, title: string) => void;
  onDeleteConversation: (convId: string) => void;
  onStartEditing: (convId: string, title: string) => void;
  onCancelEditing: () => void;
  onNotificationRead: (id: string) => void;
  onMarkAllRead: () => void;
  onTitleChange: (title: string) => void;
  isMobile?: boolean;
  drawerVisible?: boolean;
  onCloseDrawer?: () => void;
}

export const ChatSider: React.FC<ChatSiderProps> = ({
  conversations,
  currentConversationId,
  loading,
  editingId,
  editingTitle,
  notifications,
  unreadCount,
  onConversationSelect,
  onCreateConversation,
  onUpdateTitle,
  onDeleteConversation,
  onStartEditing,
  onCancelEditing,
  onNotificationRead,
  onMarkAllRead,
  onTitleChange,
  isMobile,
  drawerVisible,
  onCloseDrawer,
}) => {
  const navigate = useNavigate();
  const { user, logout } = useAuth();
  const activeConversation = conversations.find((item) => item.id === currentConversationId) ?? null;

  const notificationContent = (
    <div style={{ width: 320, maxHeight: 400, overflow: 'auto' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
        <Text strong>通知</Text>
        {unreadCount > 0 && (
          <Button
            type="link"
            size="small"
            icon={<CheckCircleOutlined />}
            onClick={onMarkAllRead}
          >
            全部已读
          </Button>
        )}
      </div>
      {notifications.length === 0 ? (
        <Empty image={Empty.PRESENTED_IMAGE_SIMPLE} description="暂无通知" />
      ) : (
        <AntdList
          dataSource={notifications}
          renderItem={(item) => (
            <AntdList.Item
              style={{
                background: item.is_read ? 'transparent' : '#f0f4ff',
                padding: '8px 0',
                borderBottom: '1px solid #f0f0f0',
              }}
              extra={
                !item.is_read && (
                  <Button
                    type="text"
                    size="small"
                    icon={<CheckCircleOutlined />}
                    onClick={() => onNotificationRead(item.id)}
                  />
                )
              }
            >
              <AntdList.Item.Meta
                title={<Text strong style={{ fontSize: 13 }}>{item.title}</Text>}
                description={
                  <div>
                    <Text style={{ fontSize: 12, display: 'block' }}>{item.content}</Text>
                    <Text type="secondary" style={{ fontSize: 11 }}>
                      {new Date(item.created_at).toLocaleString('zh-CN')}
                    </Text>
                  </div>
                }
              />
            </AntdList.Item>
          )}
        />
      )}
      <div style={{ textAlign: 'center', marginTop: 8 }}>
        <Button type="link" size="small" onClick={() => navigate('/notifications')}>
          查看全部通知
        </Button>
      </div>
    </div>
  );

  const [notificationPopoverVisible, setNotificationPopoverVisible] = React.useState(false);

  const siderContent = (
    <div style={{ display: 'flex', flexDirection: 'column', height: '100%' }}>
      <div
        style={{
          padding: '20px 16px 18px',
          borderBottom: '1px solid var(--border-light)',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
        }}
      >
        <Space size="small">
          <div
            style={{
              width: 32,
              height: 32,
              background: 'linear-gradient(135deg, var(--primary-color) 0%, var(--primary-active) 100%)',
              borderRadius: 10,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              boxShadow: '0 10px 24px rgba(79, 70, 229, 0.24)',
            }}
          >
            <MessageOutlined style={{ color: '#fff', fontSize: 18 }} />
          </div>
          <div>
            <Title level={4} style={{ margin: 0, fontSize: 18 }}>
              AI助手
            </Title>
            <Text style={{ fontSize: 12, color: 'var(--text-tertiary)' }}>
              智能创作工作台
            </Text>
          </div>
        </Space>
        <Popover
          content={notificationContent}
          title={null}
          trigger="click"
          open={notificationPopoverVisible}
          onOpenChange={setNotificationPopoverVisible}
          placement="bottomRight"
        >
          <Badge count={unreadCount} size="small">
            <Button
              type="text"
              icon={<BellOutlined />}
              style={{
                width: 36,
                height: 36,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                borderRadius: 8,
              }}
            />
          </Badge>
        </Popover>
      </div>

      <div
        style={{
          padding: '16px',
          display: 'flex',
          flexDirection: 'column',
          flex: 1,
          overflow: 'hidden',
        }}
      >
        <div
          style={{
            marginBottom: 16,
            padding: '14px 14px 12px',
            borderRadius: 18,
            background: 'linear-gradient(135deg, rgba(79, 70, 229, 0.12) 0%, rgba(79, 70, 229, 0.04) 100%)',
            border: '1px solid rgba(79, 70, 229, 0.12)',
          }}
        >
          <Text strong style={{ display: 'block', marginBottom: 6, color: 'var(--text-primary)' }}>
            当前会话
          </Text>
          <Text
            style={{
              display: 'block',
              fontSize: 13,
              color: 'var(--text-secondary)',
              lineHeight: 1.6,
            }}
          >
            {activeConversation?.title || '新对话'}
          </Text>
        </div>

        <Space orientation="vertical" size="small" style={{ width: '100%', marginBottom: '16px' }}>
          <Button
            type="primary"
            icon={<PlusCircleOutlined />}
            onClick={() => { onCreateConversation(); if (isMobile && onCloseDrawer) onCloseDrawer(); }}
            style={{
              width: '100%',
              justifyContent: 'flex-start',
              borderRadius: 14,
              height: 44,
              background: 'linear-gradient(135deg, var(--primary-color) 0%, var(--primary-active) 100%)',
              border: 'none',
              boxShadow: '0 10px 22px rgba(79, 70, 229, 0.24)',
              fontWeight: 500,
              fontSize: 14,
            }}
          >
            新对话
          </Button>
          <Button
            type="text"
            icon={<BookOutlined />}
            onClick={() => { navigate('/writing'); if (isMobile && onCloseDrawer) onCloseDrawer(); }}
            style={{
              width: '100%',
              justifyContent: 'flex-start',
              borderRadius: 14,
              height: 44,
              fontWeight: 500,
              fontSize: 14,
              color: 'var(--text-secondary)',
              background: 'var(--bg-surface)',
              border: '1px solid var(--border-light)',
              transition: 'all 0.3s ease',
            }}
          >
            我的写作
          </Button>
          <Button
            type="text"
            icon={<CompassOutlined />}
            onClick={() => { navigate('/shares'); if (isMobile && onCloseDrawer) onCloseDrawer(); }}
            style={{
              width: '100%',
              justifyContent: 'flex-start',
              borderRadius: 14,
              height: 44,
              fontWeight: 500,
              fontSize: 14,
              color: 'var(--text-secondary)',
              background: 'var(--bg-surface)',
              border: '1px solid var(--border-light)',
              transition: 'all 0.3s ease',
            }}
          >
            分享广场
          </Button>
        </Space>

        <div style={{ flex: 1, display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 }}>
            <Text strong style={{ fontSize: 14 }}>
              历史对话
            </Text>
            <Tag color="blue" style={{ marginInlineEnd: 0, borderRadius: 999 }}>
              {conversations.length}
            </Tag>
          </div>
          <div
            style={{
              flex: 1,
              overflowY: 'auto',
              overflowX: 'hidden',
              marginRight: '-8px',
              paddingRight: '8px',
              scrollbarWidth: 'thin',
              scrollbarColor: '#d9d9d9 transparent',
            }}
          >
            {loading ? (
              <Text type="secondary" style={{ fontSize: 12 }}>
                加载中...
              </Text>
            ) : (
              <List
                size="small"
                dataSource={conversations}
                renderItem={(conv) => (
                  <List.Item
                    onClick={() => onConversationSelect(conv)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault();
                        onConversationSelect(conv);
                      }
                    }}
                    style={{
                      cursor: 'pointer',
                      padding: '12px',
                      borderRadius: '14px',
                      background:
                        currentConversationId === conv.id
                          ? 'linear-gradient(135deg, rgba(79, 70, 229, 0.12) 0%, rgba(79, 70, 229, 0.04) 100%)'
                          : 'transparent',
                      border:
                        currentConversationId === conv.id
                          ? '1px solid rgba(79, 70, 229, 0.18)'
                          : '1px solid transparent',
                      boxShadow:
                        currentConversationId === conv.id
                          ? '0 12px 24px rgba(79, 70, 229, 0.10)'
                          : 'none',
                      transition: 'all var(--transition-fast)',
                    }}
                    tabIndex={0}
                    role="button"
                    aria-label={`对话: ${conv.title}`}
                  >
                    {editingId === conv.id ? (
                      <Input
                        value={editingTitle}
                        onChange={(e) => onTitleChange(e.target.value)}
                        onPressEnter={() => onUpdateTitle(conv.id, editingTitle)}
                        onBlur={() => onCancelEditing()}
                        onClick={(e) => e.stopPropagation()}
                        size="small"
                        autoFocus
                      />
                    ) : (
                      <div style={{ width: '100%' }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 4 }}>
                          <Text
                            ellipsis
                            style={{
                              flex: 1,
                              fontSize: 13,
                              fontWeight: 500,
                              color: currentConversationId === conv.id ? 'var(--primary-color)' : 'var(--text-primary)',
                            }}
                          >
                            {conv.title}
                          </Text>
                          <Space size={4}>
                            {currentConversationId === conv.id && (
                              <Tag
                                color="blue"
                                style={{ marginInlineEnd: 0, borderRadius: 999, fontSize: 11 }}
                              >
                                当前
                              </Tag>
                            )}
                            <Button
                              type="text"
                              size="small"
                              icon={<EditOutlined />}
                              onClick={(e) => {
                                e.stopPropagation();
                                onStartEditing(conv.id, conv.title);
                              }}
                              style={{ color: 'var(--text-tertiary)' }}
                            />
                            <Button
                              type="text"
                              size="small"
                              icon={<DeleteOutlined />}
                              onClick={(e) => {
                                e.stopPropagation();
                                onDeleteConversation(conv.id);
                              }}
                              style={{ color: 'var(--text-tertiary)' }}
                            />
                          </Space>
                        </div>
                        <Text type="secondary" style={{ fontSize: 11, display: 'block' }}>
                          {new Date(conv.updated_at).toLocaleTimeString('zh-CN', {
                            hour: '2-digit',
                            minute: '2-digit'
                          })}
                        </Text>
                      </div>
                    )}
                  </List.Item>
                )}
              />
            )}
          </div>
        </div>

        <div
          style={{
            marginTop: 'auto',
            paddingTop: '16px',
            borderTop: '1px solid var(--border-light)',
          }}
        >
          <Space
            orientation="horizontal"
            style={{
              width: '100%',
              alignItems: 'center',
              padding: '12px',
              borderRadius: 16,
              background: 'var(--bg-surface)',
              border: '1px solid var(--border-light)',
            }}
          >
            <Avatar
              icon={<MessageOutlined />}
              style={{
                background: 'linear-gradient(135deg, var(--primary-color) 0%, var(--primary-active) 100%)',
              }}
            />
            <div style={{ flex: 1 }}>
              <Text strong>{user?.username || '用户'}</Text>
              <Text type="secondary" style={{ display: 'block', fontSize: 12 }}>
                {user?.role === 'admin' ? '管理员' : '用户'}
              </Text>
            </div>
            <Dropdown
              menu={{
                items: [
                  {
                    key: 'logout',
                    label: (
                      <Space size={4}>
                        <LogoutOutlined />
                        <span>登出</span>
                      </Space>
                    ),
                    onClick: () => {
                      logout();
                      navigate('/login');
                    },
                    disabled: !user
                  },
                  {
                    key: 'settings',
                    label: (
                      <Space size={4}>
                        <SettingOutlined />
                        <span>设置</span>
                      </Space>
                    ),
                    onClick: () => navigate('/settings')
                  }
                ]
              }}
              placement="bottomRight"
              classNames={{
                root: 'user-dropdown'
              }}
              styles={{
                root: {
                  borderRadius: '8px',
                  boxShadow: '0 4px 16px rgba(0, 0, 0, 0.1)',
                  border: '1px solid #f0f0f0'
                }
              }}
            >
              <Button
                type="text"
                icon={<MoreOutlined />}
                style={{ color: '#595959' }}
              />
            </Dropdown>
          </Space>
        </div>
      </div>
    </div>
  );

  if (isMobile) {
    return (
      <Drawer
        placement="left"
        closable={false}
        onClose={onCloseDrawer}
        open={drawerVisible}
        bodyStyle={{ padding: 0 }}
        width={280}
      >
        {siderContent}
      </Drawer>
    );
  }

  return (
    <Sider
      width={260}
      style={{
        background:
          'linear-gradient(180deg, rgba(255,255,255,0.94) 0%, rgba(255,255,255,0.88) 100%)',
        boxShadow: '8px 0 32px rgba(15, 23, 42, 0.08)',
        position: 'fixed',
        left: 0,
        top: 0,
        bottom: 0,
        zIndex: 10,
        display: 'flex',
        flexDirection: 'column',
      }}
    >
      {siderContent}
    </Sider>
  );
};
