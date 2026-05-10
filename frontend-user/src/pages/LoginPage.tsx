import React, { useMemo, useState } from 'react';
import { Card, Form, Input, Button, Space, Typography, message, Checkbox, Modal } from 'antd';
import { UserOutlined, LockOutlined, MailOutlined, MessageOutlined } from '@ant-design/icons';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';

const { Title, Paragraph } = Typography;

const LoginPage: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'login' | 'register'>('login');
  const [loading, setLoading] = useState(false);
  const [modalOpen, setModalOpen] = useState(false);
  const [modalType, setModalType] = useState<'service' | 'privacy'>('service');
  const [loginForm] = Form.useForm();
  const [registerForm] = Form.useForm();
  const navigate = useNavigate();
  const { login, register } = useAuth();

  const loginAgreed = Form.useWatch('agreement', loginForm) ?? false;
  const registerAgreed = Form.useWatch('agreement', registerForm) ?? false;

  const handleLogin = async (values: { username: string; password: string; agreement: boolean }) => {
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

  const handleRegister = async (values: { username: string; email: string; password: string; agreement: boolean }) => {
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

  const openAgreementModal = (type: 'service' | 'privacy') => {
    setModalType(type);
    setModalOpen(true);
  };

  const modalTitle = modalType === 'service' ? '服务协议' : '隐私协议';
  const modalContent = useMemo(() => {
    if (modalType === 'service') {
      return (
        <Typography style={{ lineHeight: 1.8 }}>
          <Title level={5}>一、服务说明</Title>
          <Paragraph>
            本系统为 AI 写作辅助平台，提供对话、写作、章节编辑、作品分享等功能。你在使用服务前应充分理解并遵守本协议。
          </Paragraph>
          <Title level={5}>二、账号与使用规则</Title>
          <Paragraph>
            你应妥善保管账号与密码，不得将账号用于违法违规内容或侵犯他人权益的行为。平台有权依据规则对违规账号采取限制措施。
          </Paragraph>
          <Title level={5}>三、内容与责任</Title>
          <Paragraph>
            你应对自行输入、生成、发布的内容负责。平台不对因使用生成内容导致的直接或间接损失承担责任。
          </Paragraph>
        </Typography>
      );
    }

    return (
      <Typography style={{ lineHeight: 1.8 }}>
        <Title level={5}>一、信息收集</Title>
        <Paragraph>
          为完成登录与基础功能，我们可能收集账号信息（用户名、邮箱）以及必要的身份凭证（访问令牌）。在你授权或使用相关功能时，才会收集对应信息。
        </Paragraph>
        <Title level={5}>二、信息使用</Title>
        <Paragraph>
          收集的信息仅用于账号认证、功能实现与服务优化，不会用于与服务无关的目的。我们不会在未获得你明确同意的情况下向第三方提供你的个人信息（法律法规另有规定的除外）。
        </Paragraph>
        <Title level={5}>三、信息安全</Title>
        <Paragraph>
          我们将采取合理的技术与管理措施保护你的信息安全，并在达到目的后按规定期限保存或删除相关数据。
        </Paragraph>
      </Typography>
    );
  }, [modalType]);

  return (
    <div className="user-glass-login-container">
      <Modal
        title={modalTitle}
        open={modalOpen}
        onCancel={() => setModalOpen(false)}
        footer={null}
        width={720}
        styles={{ body: { maxHeight: '60vh', overflow: 'auto' } }}
      >
        {modalContent}
      </Modal>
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
              onClick={() => {
                setActiveTab('login');
                registerForm.resetFields();
              }}
            >
              登录
            </Button>
            <Button
              className={`user-tab-button ${activeTab === 'register' ? 'active' : 'inactive'}`}
              onClick={() => {
                setActiveTab('register');
                loginForm.resetFields();
              }}
            >
              注册
            </Button>
          </Space>

          {activeTab === 'login' ? (
            <Form
              form={loginForm}
              layout="vertical"
              onFinish={handleLogin}
              initialValues={{ username: '', password: '', agreement: false }}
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
              <Form.Item
                className="user-login-agreement"
                name="agreement"
                valuePropName="checked"
                rules={[
                  {
                    validator: async (_, value: boolean) => {
                      if (value) return;
                      throw new Error('请先阅读并同意服务协议与隐私协议');
                    },
                  },
                ]}
              >
                <Checkbox>
                  我已阅读并同意
                  <Typography.Link
                    onClick={(e) => {
                      e.preventDefault();
                      openAgreementModal('service');
                    }}
                  >
                    《服务协议》
                  </Typography.Link>
                  和
                  <Typography.Link
                    onClick={(e) => {
                      e.preventDefault();
                      openAgreementModal('privacy');
                    }}
                  >
                    《隐私协议》
                  </Typography.Link>
                </Checkbox>
              </Form.Item>
              <Form.Item style={{ marginTop: 24 }}>
                <Button
                  type="primary"
                  htmlType="submit"
                  className="user-login-button"
                  loading={loading}
                  disabled={!loginAgreed}
                >
                  登录
                </Button>
              </Form.Item>
            </Form>
          ) : (
            <Form
              form={registerForm}
              layout="vertical"
              onFinish={handleRegister}
              initialValues={{ username: '', email: '', password: '', agreement: false }}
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
              <Form.Item
                className="user-login-agreement"
                name="agreement"
                valuePropName="checked"
                rules={[
                  {
                    validator: async (_, value: boolean) => {
                      if (value) return;
                      throw new Error('请先阅读并同意服务协议与隐私协议');
                    },
                  },
                ]}
              >
                <Checkbox>
                  我已阅读并同意
                  <Typography.Link
                    onClick={(e) => {
                      e.preventDefault();
                      openAgreementModal('service');
                    }}
                  >
                    《服务协议》
                  </Typography.Link>
                  和
                  <Typography.Link
                    onClick={(e) => {
                      e.preventDefault();
                      openAgreementModal('privacy');
                    }}
                  >
                    《隐私协议》
                  </Typography.Link>
                </Checkbox>
              </Form.Item>
              <Form.Item style={{ marginTop: 24 }}>
                <Button
                  type="primary"
                  htmlType="submit"
                  className="user-login-button"
                  loading={loading}
                  disabled={!registerAgreed}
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
