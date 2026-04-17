import React, { useMemo, useCallback, useState, useEffect, useRef } from 'react';
import { Layout, Menu, Avatar, Badge, Popover, List, Typography, Button, Empty, Spin, Drawer, Dropdown, Space } from 'antd';
import {
  HomeOutlined,
  UserOutlined,
  MessageOutlined,
  BookOutlined,
  ShareAltOutlined,
  BellOutlined,
  LogoutOutlined,
  EditOutlined,
  SettingOutlined,
  FileTextOutlined,
  DeleteOutlined,
  MenuOutlined,
  CloseOutlined,
  MoreOutlined,
  LoginOutlined,
  SunOutlined,
  MoonOutlined,
  DesktopOutlined,
} from '@ant-design/icons';
import { useNavigate, useLocation, Outlet } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { useTheme } from '../contexts/ThemeContext';
import type { NotificationItem } from '../types';
import { notificationService } from '../services/notification';

const { Sider, Content } = Layout;
const { Text } = Typography;

const MainLayout: React.FC = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { user, logout } = useAuth();
  const { resolvedTheme, setTheme } = useTheme();
  const [notifications, setNotifications] = useState<NotificationItem[]>([]);
  const [notificationLoading, setNotificationLoading] = useState(false);
  const [notificationPopoverVisible, setNotificationPopoverVisible] = useState(false);
  const [isMobile, setIsMobile] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [themeDropdownOpen, setThemeDropdownOpen] = useState(false);
  
  // 检测屏幕尺寸
  useEffect(() => {
    const checkScreenSize = () => {
      setIsMobile(window.innerWidth < 768);
    };
    
    checkScreenSize();
    window.addEventListener('resize', checkScreenSize);
    return () => window.removeEventListener('resize', checkScreenSize);
  }, []);

  const loadNotifications = useCallback(async () => {
    setNotificationLoading(true);
    try {
      const data = await notificationService.getNotifications();
      setNotifications(data.slice(0, 10));
    } catch (error) {
      console.error('加载通知失败:', error);
    } finally {
      setNotificationLoading(false);
    }
  }, []);

  useEffect(() => {
    loadNotifications();
    const interval = setInterval(loadNotifications, 30000);
    return () => clearInterval(interval);
  }, [loadNotifications]);

  const unreadCount = useMemo(
    () => notifications.filter((n) => !n.is_read).length,
    [notifications]
  );

  const menuItems = useMemo(
    () => [
      { key: '/', icon: <HomeOutlined />, label: '首页' },
      { key: '/writing', icon: <EditOutlined />, label: '写作' },
      { key: '/books', icon: <BookOutlined />, label: '我的作品' },
      { key: '/shares', icon: <ShareAltOutlined />, label: '分享广场' },
      { key: '/notifications', icon: <BellOutlined />, label: '通知中心' },
      { key: '/settings', icon: <SettingOutlined />, label: '设置' },
    ],
    []
  );

  const handleMenuClick = useCallback(
    (key: string) => {
      if (key === '/notifications') {
        navigate('/notifications');
      } else {
        navigate(key);
      }
    },
    [navigate]
  );

  const handleLogout = useCallback(() => {
    logout();
    navigate('/login');
  }, [logout, navigate]);

  const handleMarkAsRead = useCallback(
    async (id: string) => {
      try {
        await notificationService.markAsRead(id);
        setNotifications((prev) =>
          prev.map((n) => (n._id === id ? { ...n, is_read: true } : n))
        );
      } catch (error) {
        console.error('标记已读失败:', error);
      }
    },
    []
  );

  const handleMarkAllAsRead = useCallback(async () => {
    try {
      await notificationService.markAllAsRead();
      setNotifications((prev) => prev.map((n) => ({ ...n, is_read: true })));
    } catch (error) {
      console.error('标记全部已读失败:', error);
    }
  }, []);

  const notificationContent = useMemo(() => {
    if (notificationLoading) {
      return (
        <div style={{ padding: 24, textAlign: 'center' }}>
          <Spin />
        </div>
      );
    }

    if (notifications.length === 0) {
      return (
        <Empty
          image={Empty.PRESENTED_IMAGE_SIMPLE}
          description="暂无通知"
          style={{ padding: '24px 0' }}
        />
      );
    }

    return (
      <List
        dataSource={notifications}
        renderItem={(item) => (
          <List.Item
            className="user-list-item"
            style={{
              padding: '12px 8px',
              background: item.is_read ? 'transparent' : '#f0f4ff',
              borderRadius: 8,
              marginBottom: 4,
            }}
            onClick={() => handleMarkAsRead(item._id)}
          >
            <List.Item.Meta
              avatar={
                <Avatar
                  className="user-avatar-gradient"
                  icon={
                    item.type === 'system' ? (
                      <BellOutlined />
                    ) : item.type === '作品审核' ? (
                      <FileTextOutlined />
                    ) : item.type === '作品删除' ? (
                      <DeleteOutlined />
                    ) : (
                      <MessageOutlined />
                    )
                  }
                />
              }
              title={
                <Text strong={!item.is_read} style={{ fontSize: 14 }}>
                  {item.title}
                </Text>
              }
              description={
                <Text type="secondary" style={{ fontSize: 12 }}>
                  {item.content}
                </Text>
              }
            />
          </List.Item>
        )}
      />
    );
  }, [notificationLoading, notifications, handleMarkAsRead]);

  return (
    <Layout style={{ minHeight: '100vh' }}>
      {/* 桌面端侧边栏 */}
      {!isMobile && (
        <Sider
          width={220}
          className="user-sider"
          style={{
            position: 'fixed',
            left: 0,
            top: 0,
            bottom: 0,
            display: 'flex',
            flexDirection: 'column',
          }}
        >
          <div
            style={{
              padding: '20px 20px',
              borderBottom: '1px solid var(--border-light)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: 12,
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: 12, flex: 1 }}>
              <Avatar
                className="user-avatar-gradient"
                icon={<MessageOutlined />}
                size={40}
              />
              <div style={{ overflow: 'hidden', flex: 1 }}>
                <div
                  style={{
                    fontSize: 16,
                    fontWeight: 700,
                    whiteSpace: 'nowrap',
                    overflow: 'hidden',
                    textOverflow: 'ellipsis',
                    background: 'linear-gradient(135deg, var(--primary-color) 0%, var(--primary-active) 100%)',
                    WebkitBackgroundClip: 'text',
                    WebkitTextFillColor: 'transparent',
                  }}
                >
                  {user?.username || '用户'}
                </div>
              </div>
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
                    onClick: handleLogout,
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
                style={{ color: 'var(--text-secondary)' }}
              />
            </Dropdown>
          </div>

          <Menu
            mode="inline"
            selectedKeys={[location.pathname]}
            items={menuItems}
            onClick={({ key }) => handleMenuClick(key)}
            style={{ flex: 1, padding: '12px 8px', border: 'none' }}
          />

          <div
            style={{
              padding: '16px 20px',
              borderTop: '1px solid var(--border-light)',
            }}
          >
            <Dropdown
              menu={{
                items: [
                  {
                    key: 'light',
                    label: (
                      <Space size={8}>
                        <SunOutlined style={{ color: resolvedTheme === 'light' ? 'var(--primary-color)' : undefined }} />
                        <span>浅色模式</span>
                      </Space>
                    ),
                    onClick: () => setTheme('light'),
                  },
                  {
                    key: 'dark',
                    label: (
                      <Space size={8}>
                        <MoonOutlined style={{ color: resolvedTheme === 'dark' ? 'var(--primary-color)' : undefined }} />
                        <span>深色模式</span>
                      </Space>
                    ),
                    onClick: () => setTheme('dark'),
                  },
                  {
                    key: 'system',
                    label: (
                      <Space size={8}>
                        <DesktopOutlined style={{ color: resolvedTheme === 'system' ? 'var(--primary-color)' : undefined }} />
                        <span>跟随系统</span>
                      </Space>
                    ),
                    onClick: () => setTheme('system'),
                  },
                ],
              }}
              trigger={['click']}
              placement="topLeft"
            >
              <Button
                type="text"
                icon={resolvedTheme === 'dark' ? <MoonOutlined /> : <SunOutlined />}
                style={{
                  width: '100%',
                  justifyContent: 'flex-start',
                  color: 'var(--text-secondary)',
                  marginBottom: 8,
                }}
              >
                {resolvedTheme === 'dark' ? '深色模式' : '浅色模式'}
              </Button>
            </Dropdown>
            <Button
              type="text"
              icon={<LogoutOutlined />}
              onClick={handleLogout}
              className="user-nav-button"
              style={{ color: 'var(--error-color)', width: '100%', justifyContent: 'flex-start' }}
            >
              退出登录
            </Button>
          </div>
        </Sider>
      )}

      {/* 移动端菜单按钮 */}
      {isMobile && (
        <div
          style={{
            position: 'fixed',
            left: 16,
            top: 16,
            zIndex: 1001,
          }}
        >
          <Button
            type="primary"
            icon={<MenuOutlined />}
            onClick={() => setMobileMenuOpen(true)}
            className="user-avatar-gradient"
            style={{
              width: 48,
              height: 48,
              borderRadius: '50%',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          />
        </div>
      )}

      {/* 移动端侧边菜单 */}
      <Drawer
        title={
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', width: '100%' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
              <Avatar
                className="user-avatar-gradient"
                icon={<MessageOutlined />}
                size={32}
              />
              <span>{user?.username || '用户'}</span>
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
                      handleLogout();
                      setMobileMenuOpen(false);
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
                    onClick: () => {
                      navigate('/settings');
                      setMobileMenuOpen(false);
                    }
                  }
                ]
              }}
              placement="bottomRight"
              classNames={{
                root: 'user-dropdown-mobile'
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
                style={{ color: 'var(--text-secondary)' }}
              />
            </Dropdown>
          </div>
        }
        placement="left"
        onClose={() => setMobileMenuOpen(false)}
        open={mobileMenuOpen}
        width={280}
        className="user-sider"
      >
        <Menu
          mode="inline"
          selectedKeys={[location.pathname]}
          items={menuItems}
          onClick={({ key }) => {
            handleMenuClick(key);
            setMobileMenuOpen(false);
          }}
          style={{ flex: 1, padding: '12px 8px', border: 'none', height: '80vh' }}
        />
        <div
          style={{
            padding: '16px 20px',
            borderTop: '1px solid var(--border-light)',
            marginTop: '20px',
          }}
        >
          <Button
            type="text"
            icon={<LogoutOutlined />}
            onClick={() => {
              handleLogout();
              setMobileMenuOpen(false);
            }}
            className="user-nav-button"
            style={{ color: 'var(--error-color)' }}
          >
            退出登录
          </Button>
        </div>
      </Drawer>

      <Layout style={{ marginLeft: isMobile ? 0 : 220 }}>
        <Content 
          className="user-content" 
          style={{ 
            padding: isMobile ? '72px 16px 24px' : '24px 28px',
            minHeight: '100vh'
          }}
        >
          <Outlet />
        </Content>
      </Layout>

      <Popover
        content={notificationContent}
        title={
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <span>通知中心</span>
            {unreadCount > 0 && (
              <Button type="link" size="small" onClick={handleMarkAllAsRead}>
                全部已读
              </Button>
            )}
          </div>
        }
        trigger="click"
        open={notificationPopoverVisible}
        onOpenChange={setNotificationPopoverVisible}
        placement={isMobile ? "topRight" : "bottomRight"}
        overlayClassName="user-popover"
        overlayInnerStyle={{ 
          width: isMobile ? '90vw' : 360, 
          maxHeight: 480, 
          overflow: 'auto'
        }}
      >
        <div
          style={{
            position: 'fixed',
            right: isMobile ? 16 : 24,
            bottom: isMobile ? 16 : 24,
            cursor: 'pointer',
            zIndex: 1000,
          }}
        >
          <Badge count={unreadCount} className="user-badge" size="small" offset={[-2, 2]}>
            <Avatar
              size={isMobile ? 40 : 48}
              className="user-avatar-gradient"
              icon={<BellOutlined style={{ fontSize: isMobile ? 16 : 20 }} />}
              style={{ boxShadow: '0 4px 16px rgba(22, 93, 255, 0.4)' }}
            />
          </Badge>
        </div>
      </Popover>
    </Layout>
  );
};

export default MainLayout;