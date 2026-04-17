import { useState, useCallback } from 'react'
import { useNavigate } from 'react-router-dom'
import { Form, Input, Button, Card, message, Modal, Divider } from 'antd'
import { UserOutlined, LockOutlined, MailOutlined, UserAddOutlined, TabletOutlined } from '@ant-design/icons'
import { authService } from '../services/auth'
import api from '../services/api'

export default function LoginPage() {
  const [loading, setLoading] = useState(false)
  const [registerModalVisible, setRegisterModalVisible] = useState(false)
  const [registerLoading, setRegisterLoading] = useState(false)
  const navigate = useNavigate()

  const handleLogin = useCallback(async (values: { username: string; password: string }) => {
    setLoading(true)
    try {
      const response = await authService.login(values.username, values.password)
      localStorage.setItem('admin_token', response.access_token)
      localStorage.setItem('admin_user', JSON.stringify(response.user))
      message.success('登录成功')
      navigate('/dashboard')
    } catch (error: unknown) {
      const err = error as { response?: { data?: { detail?: string } } }
      message.error(err.response?.data?.detail || '登录失败，请检查用户名和密码')
    } finally {
      setLoading(false)
    }
  }, [navigate])

  const handleRegister = useCallback(async (values: { username: string; email: string; password: string }) => {
    setRegisterLoading(true)
    try {
      await api.post('/api/admin/register-super-admin', values, {
        headers: {
          'X-Admin-Secret': 'admin-secret-key-2024',
        },
      })
      message.success('注册成功！请登录')
      setRegisterModalVisible(false)
    } catch (error: unknown) {
      const err = error as { response?: { data?: { detail?: string } } }
      message.error(err.response?.data?.detail || '注册失败')
    } finally {
      setRegisterLoading(false)
    }
  }, [])

  return (
    <div className="glass-login-container">
      <Card className="glass-card" style={{ width: 440, padding: '8px' }}>
        <div style={{ padding: '32px 40px 40px' }}>
          <div className="login-logo">
            <TabletOutlined style={{ color: '#fff', fontSize: 32 }} />
          </div>
          <h1 className="login-title" style={{ textAlign: 'center' }}>AI写作管理后台</h1>
          <p className="login-subtitle" style={{ textAlign: 'center', marginBottom: 32 }}>管理员登录入口</p>

          <Form
            name="login"
            onFinish={handleLogin}
            autoComplete="off"
            size="large"
          >
            <Form.Item
              name="username"
              rules={[{ required: true, message: '请输入用户名' }]}
            >
              <Input
                className="login-input"
                prefix={<UserOutlined style={{ color: '#8c8c8c' }} />}
                placeholder="用户名"
              />
            </Form.Item>

            <Form.Item
              name="password"
              rules={[{ required: true, message: '请输入密码' }]}
            >
              <Input.Password
                className="login-input"
                prefix={<LockOutlined style={{ color: '#8c8c8c' }} />}
                placeholder="密码"
              />
            </Form.Item>

            <Form.Item style={{ marginBottom: 16, marginTop: 32 }}>
              <Button
                type="primary"
                htmlType="submit"
                loading={loading}
                className="login-button"
              >
                登录
              </Button>
            </Form.Item>
          </Form>

          <Divider className="login-divider" plain style={{ margin: '24px 0', color: '#d9d9d9' }}>
            <span style={{ fontSize: 12, color: '#8c8c8c' }}>还没有账号?</span>
          </Divider>

          <Button
            className="register-button"
            icon={<UserAddOutlined />}
            onClick={() => setRegisterModalVisible(true)}
          >
            注册管理员账号
          </Button>
        </div>
      </Card>

      <Modal
        title={<span style={{ fontSize: 18, fontWeight: 600 }}>注册管理员账号</span>}
        open={registerModalVisible}
        onCancel={() => setRegisterModalVisible(false)}
        footer={null}
        destroyOnHidden
        centered
        className="modal-glass"
        styles={{
          mask: { backdropFilter: 'blur(4px)' },
          body: { padding: 0 }
        }}
      >
        <div style={{ padding: '32px 32px 24px' }}>
          <Form
            name="register"
            onFinish={handleRegister}
            autoComplete="off"
            layout="vertical"
            initialValues={{ username: '', email: '', password: '' }}
          >
            <Form.Item
              name="username"
              label="用户名"
              rules={[{ required: true, message: '请输入用户名' }]}
            >
              <Input
                className="login-input"
                prefix={<UserOutlined style={{ color: '#8c8c8c' }} />}
                placeholder="请输入用户名"
                size="large"
              />
            </Form.Item>

            <Form.Item
              name="email"
              label="邮箱"
              rules={[
                { required: true, message: '请输入邮箱' },
                { type: 'email', message: '请输入有效的邮箱地址' }
              ]}
            >
              <Input
                className="login-input"
                prefix={<MailOutlined style={{ color: '#8c8c8c' }} />}
                placeholder="请输入邮箱"
                size="large"
              />
            </Form.Item>

            <Form.Item
              name="password"
              label="密码"
              rules={[
                { required: true, message: '请输入密码' },
                { min: 6, message: '密码至少6个字符' }
              ]}
            >
              <Input.Password
                className="login-input"
                prefix={<LockOutlined style={{ color: '#8c8c8c' }} />}
                placeholder="请输入密码"
                size="large"
              />
            </Form.Item>

            <Form.Item style={{ marginTop: 24 }}>
              <Button
                type="primary"
                htmlType="submit"
                loading={registerLoading}
                className="login-button"
              >
                注册
              </Button>
            </Form.Item>
          </Form>
        </div>
      </Modal>
    </div>
  )
}
