import { useState, useMemo, useCallback } from 'react'
import { Outlet, useNavigate, useLocation } from 'react-router-dom'
import { Layout, Menu, Dropdown, Avatar, Button, Space } from 'antd'
import {
  DashboardOutlined,
  UserOutlined,
  BookOutlined,
  ShareAltOutlined,
  FileTextOutlined,
  LogoutOutlined,
  MenuFoldOutlined,
  MenuUnfoldOutlined,
  SettingOutlined,
  TabletOutlined,
  SunOutlined,
  MoonOutlined,
  DesktopOutlined,
} from '@ant-design/icons'
import type { AdminUser } from '../types'
import { authService } from '../services/auth'
import { useTheme } from '../contexts/ThemeContext'

const { Header, Sider, Content } = Layout

const menuItems = [
  {
    key: '/dashboard',
    icon: <DashboardOutlined />,
    label: '仪表盘',
  },
  {
    key: '/users',
    icon: <UserOutlined />,
    label: '用户管理',
  },
  {
    key: '/books',
    icon: <BookOutlined />,
    label: '书籍管理',
  },
  {
    key: '/shares',
    icon: <ShareAltOutlined />,
    label: '分享管理',
  },
  {
    key: '/logs',
    icon: <FileTextOutlined />,
    label: '操作日志',
  },
]

export default function AdminLayout() {
  const [collapsed, setCollapsed] = useState(false)
  const navigate = useNavigate()
  const location = useLocation()
  const { theme, resolvedTheme, setTheme } = useTheme()

  const user = useMemo(() => {
    const stored = localStorage.getItem('admin_user')
    return stored ? (JSON.parse(stored) as AdminUser) : null
  }, [])

  const handleMenuClick = useCallback(
    (key: string) => {
      navigate(key)
    },
    [navigate]
  )

  const handleLogout = useCallback(() => {
    authService.logout()
    navigate('/login')
  }, [navigate])

  const userMenuItems = useMemo(
    () => [
      {
        key: 'profile',
        icon: <UserOutlined />,
        label: '个人信息',
      },
      {
        key: 'settings',
        icon: <SettingOutlined />,
        label: '系统设置',
      },
      {
        type: 'divider' as const,
      },
      {
        key: 'logout',
        icon: <LogoutOutlined />,
        label: '退出登录',
        danger: true,
      },
    ],
    []
  )

  const handleUserMenuClick = useCallback(
    ({ key }: { key: string }) => {
      if (key === 'logout') {
        handleLogout()
      }
    },
    [handleLogout]
  )

  const themeMenuItems = useMemo(() => [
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
          <DesktopOutlined style={{ color: theme === 'system' ? 'var(--primary-color)' : undefined }} />
          <span>跟随系统</span>
        </Space>
      ),
      onClick: () => setTheme('system'),
    },
  ], [resolvedTheme, setTheme, theme])

  return (
    <Layout className="admin-layout" style={{ minHeight: '100vh' }}>
      <Sider
        collapsible
        collapsed={collapsed}
        onCollapse={setCollapsed}
        trigger={null}
        width={240}
        collapsedWidth={80}
        className="admin-sider"
        style={{
          position: 'fixed',
          left: 0,
          top: 0,
          bottom: 0,
          zIndex: 100,
          display: 'flex',
          flexDirection: 'column',
        }}
      >
        <div
          style={{
            padding: collapsed ? '20px 16px' : '20px 24px',
            borderBottom: '1px solid var(--border-light)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: collapsed ? 'center' : 'flex-start',
            gap: 12,
            height: 64,
          }}
        >
          <div
            style={{
              width: 40,
              height: 40,
              background: 'linear-gradient(135deg, var(--primary-color) 0%, var(--primary-active) 100%)',
              borderRadius: 10,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              flexShrink: 0,
              boxShadow: '0 4px 12px rgba(79, 70, 229, 0.3)',
            }}
          >
            <TabletOutlined style={{ color: '#fff', fontSize: 20 }} />
          </div>
          {!collapsed && (
            <div style={{ overflow: 'hidden' }}>
              <div
                style={{
                  fontSize: 16,
                  fontWeight: 700,
                  whiteSpace: 'nowrap',
                  background: 'linear-gradient(135deg, var(--primary-color) 0%, var(--primary-active) 100%)',
                  WebkitBackgroundClip: 'text',
                  WebkitTextFillColor: 'transparent',
                }}
              >
                AI写作后台
              </div>
            </div>
          )}
        </div>

        <Menu
          mode="inline"
          selectedKeys={[location.pathname]}
          items={menuItems}
          onClick={({ key }) => handleMenuClick(key)}
          className="admin-menu"
          style={{ flex: 1, padding: '12px 8px' }}
        />
      </Sider>

      <Layout style={{ marginLeft: collapsed ? 80 : 240, transition: 'margin-left 0.2s' }}>
        <Header className="admin-header" style={{ padding: '0 24px', position: 'sticky', top: 0, zIndex: 99 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', height: '100%' }}>
            <Button
              type="text"
              icon={collapsed ? <MenuUnfoldOutlined /> : <MenuFoldOutlined />}
              onClick={() => setCollapsed(!collapsed)}
              style={{
                width: 40,
                height: 40,
                borderRadius: 'var(--radius-md)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontSize: 16,
              }}
            />
            <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
              <Dropdown
                menu={{ items: themeMenuItems }}
                trigger={['click']}
                placement="bottomRight"
              >
              <Button
                type="text"
                icon={resolvedTheme === 'dark' ? <MoonOutlined /> : <SunOutlined />}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  width: 40,
                  height: 40,
                  borderRadius: 'var(--radius-md)',
                }}
              />
            </Dropdown>
            <Dropdown
              menu={{ items: userMenuItems, onClick: handleUserMenuClick }}
              placement="bottomRight"
              trigger={['click']}
            >
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: 12,
                  cursor: 'pointer',
                  padding: '8px 12px',
                  borderRadius: 12,
                  transition: 'all 0.3s ease',
                }}
              >
                <Avatar
                  icon={<UserOutlined />}
                  style={{
                    background: 'linear-gradient(135deg, var(--primary-color) 0%, var(--primary-active) 100%)',
                    boxShadow: '0 2px 8px rgba(79, 70, 229, 0.3)',
                  }}
                />
                <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-start', lineHeight: 1.2 }}>
                  <span style={{ fontSize: 14, fontWeight: 600, color: 'var(--text-primary)', marginBottom: 2 }}>
                    {user?.username || '管理员'}
                  </span>
                  <span style={{ fontSize: 12, color: 'var(--text-tertiary)' }}>系统管理员</span>
                </div>
              </div>
            </Dropdown>
            </div>
          </div>
        </Header>

        <Content
          className="admin-content"
          style={{
            padding: '24px 28px',
            minHeight: 'calc(100vh - 64px)',
          }}
        >
          <Outlet />
        </Content>
      </Layout>
    </Layout>
  )
}
