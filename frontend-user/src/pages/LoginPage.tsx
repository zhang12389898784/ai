import React, { useState } from 'react';
import { Card, Form, Input, Button, Space, Typography, message } from 'antd';
import { UserOutlined, LockOutlined, MailOutlined, MessageOutlined } from '@ant-design/icons';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';

const { Title, Paragraph } = Typography;

const LoginPage: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'login' | 'register'>('login');
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();
  const { login, register } = useAuth();

  const handleLogin = async (values: { username: string; password: string }) => {
    setLoading(true);
    try {
      await login(values.username, values.password);
      navigate('/');
    } catch (error: unknown) {
      const err = error as { response?: { data?: { detail?: string } } };
      const msg = err.response?.data?.detail || '登录失败';
      if (typeof msg === 'string' && msg.includes('inactive')) {
        message.error('账号已被禁用');
      } else {
        message.error(msg || '登录失败');
      }
    } finally {
      setLoading(false);
    }
  };

  const handleRegister = async (values: { username: string; email: string; password: string }) => {
    setLoading(true);
    try {
      await register(values.username, values.email, values.password);
      message.success('注册成功');
      navigate('/');
    } catch (error: unknown) {
      const err = error as { response?: { data?: { detail?: string } } };
      message.error(err.response?.data?.detail || '注册失败');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="user-glass-login-container">
      <Card className="user-glass-card" style={{ width: 440, padding: '8px' }}>
        <div style={{ padding: '32px 40px 40px' }}>
          <div className="user-login-logo">
            <MessageOutlined style={{ color: '#fff', fontSize: 32 }} />
          </div>
          <Title level={2} className="user-login-title" style={{ textAlign: 'center' }}>AI写作助手</Title>
          <Paragraph className="user-login-subtitle" style={{ textAlign: 'center', marginBottom: 32 }}>
            {activeTab === 'login' ? '欢迎回来，请登录您的账号' : '创建新账户开始写作之旅'}
          </Paragraph>

          <Space orientation="horizontal" style={{ width: '100%', marginBottom: 24 }} size="small">
            <Button
              className={`user-tab-button ${activeTab === 'login' ? 'active' : 'inactive'}`}
              onClick={() => setActiveTab('login')}
            >
              登录
            </Button>
            <Button
              className={`user-tab-button ${activeTab === 'register' ? 'active' : 'inactive'}`}
              onClick={() => setActiveTab('register')}
            >
              注册
            </Button>
          </Space>

          {activeTab === 'login' ? (
            <Form
              layout="vertical"
              onFinish={handleLogin}
              initialValues={{ username: '', password: '' }}
            >
              <Form.Item
                name="username"
                rules={[{ required: true, message: '请输入用户名' }]}
              >
                <Input
                  className="user-login-input"
                  prefix={<UserOutlined style={{ color: '#8c8c8c' }} />}
                  placeholder="请输入用户名"
                  size="large"
                />
              </Form.Item>
              <Form.Item
                name="password"
                rules={[{ required: true, message: '请输入密码' }]}
              >
                <Input.Password
                  className="user-login-input"
                  prefix={<LockOutlined style={{ color: '#8c8c8c' }} />}
                  placeholder="请输入密码"
                  size="large"
                />
              </Form.Item>
              <Form.Item style={{ marginTop: 24 }}>
                <Button
                  type="primary"
                  htmlType="submit"
                  className="user-login-button"
                  loading={loading}
                >
                  登录
                </Button>
              </Form.Item>
            </Form>
          ) : (
            <Form
              layout="vertical"
              onFinish={handleRegister}
              initialValues={{ username: '', email: '', password: '' }}
            >
              <Form.Item
                name="username"
                rules={[{ required: true, message: '请输入用户名' }]}
              >
                <Input
                  className="user-login-input"
                  prefix={<UserOutlined style={{ color: '#8c8c8c' }} />}
                  placeholder="请输入用户名"
                  size="large"
                />
              </Form.Item>
              <Form.Item
                name="email"
                rules={[
                  { required: true, message: '请输入邮箱' },
                  { type: 'email', message: '请输入有效的邮箱地址' }
                ]}
              >
                <Input
                  className="user-login-input"
                  prefix={<MailOutlined style={{ color: '#8c8c8c' }} />}
                  placeholder="请输入邮箱"
                  size="large"
                />
              </Form.Item>
              <Form.Item
                name="password"
                rules={[
                  { required: true, message: '请输入密码' },
                  { min: 6, message: '密码至少6个字符' }
                ]}
              >
                <Input.Password
                  className="user-login-input"
                  prefix={<LockOutlined style={{ color: '#8c8c8c' }} />}
                  placeholder="请输入密码"
                  size="large"
                />
              </Form.Item>
              <Form.Item style={{ marginTop: 24 }}>
                <Button
                  type="primary"
                  htmlType="submit"
                  className="user-login-button"
                  loading={loading}
                >
                  注册
                </Button>
              </Form.Item>
            </Form>
          )}
        </div>
      </Card>
    </div>
  );
};

export default LoginPage;