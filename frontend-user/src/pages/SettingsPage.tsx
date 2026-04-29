import React, { useState, useEffect, useCallback } from 'react';
import { Layout, Card, Form, Input, Select, Slider, Switch, Button, message, Tabs, Divider, Typography, Space, Spin, Modal, List, Popconfirm, Empty, Tag } from 'antd';
import { UserOutlined, BulbOutlined, LockOutlined, PlusOutlined, EditOutlined, DeleteOutlined, ArrowLeftOutlined, FileTextOutlined } from '@ant-design/icons';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import userSettingsService from '../services/userSettings';
import languageStyleService from '../services/customLanguageStyle';
import { aiConfigService, type WritingTemplate, type WritingTemplateCreate, type WritingTemplateUpdate } from '../services/aiConfig';
import type { WritingStyleSettings, PrivacySettings } from '../services/userSettings';
import type { LanguageStyle, LanguageStyleCreate, LanguageStyleUpdate } from '../services/customLanguageStyle';

const { Content } = Layout;
const { Title, Text } = Typography;
const { Option } = Select;
const { TextArea } = Input;

const WritingStylePreview: React.FC<{ settings: WritingStyleSettings; styles: LanguageStyle[] }> = ({ settings, styles }) => {
  const currentStyle = styles.find(s => s.id === settings.language_style || `custom_${s.id}` === settings.language_style);
  
  const previewText: Record<string, string> = {
    formal: '经过深入分析与研究，本文将从多个维度进行阐述。',
    casual: '这个功能超好用！测试了一下，确实不错~',
    literary: '春风拂过湖面，泛起层层涟漪，如诗如画。'
  };

  const getPreviewText = () => {
    if (currentStyle && !currentStyle.is_preset) {
      return '使用自定义语言风格：' + (currentStyle.description || currentStyle.name);
    }
    return previewText[settings.language_style] || '选择一个语言风格来预览效果。';
  };

  return (
    <Card size="small" style={{ background: '#fafafa' }}>
      <Text type="secondary" style={{ fontSize: 12 }}>预览效果：</Text>
      <div style={{ marginTop: 8, fontStyle: settings.language_style === 'literary' ? 'italic' : 'normal' }}>
        {getPreviewText()}
      </div>
      <Divider style={{ margin: '12px 0' }} />
      <Space>
        <Text type="secondary" style={{ fontSize: 12 }}>创造力:</Text>
        <Slider
          value={settings.creativity}
          min={0}
          max={100}
          style={{ width: 120 }}
          size="small"
          disabled
        />
        <Text type="secondary" style={{ fontSize: 12 }}>最大长度：</Text>
        <Text strong>{settings.max_length}字</Text>
      </Space>
    </Card>
  );
};

const SettingsPage: React.FC = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [allStyles, setAllStyles] = useState<LanguageStyle[]>([]);
  const [styleModalVisible, setStyleModalVisible] = useState(false);
  const [editingStyle, setEditingStyle] = useState<LanguageStyle | null>(null);
  const [styleForm] = Form.useForm();
  const [isMobile, setIsMobile] = useState(false);
  const [allTemplates, setAllTemplates] = useState<WritingTemplate[]>([]);
  const [templateModalVisible, setTemplateModalVisible] = useState(false);
  const [editingTemplate, setEditingTemplate] = useState<WritingTemplate | null>(null);
  const [templateForm] = Form.useForm();
  const [templateTypeFilter, setTemplateTypeFilter] = useState<string | undefined>(undefined);

  useEffect(() => {
    const checkScreenSize = () => {
      setIsMobile(window.innerWidth < 768);
    };
    
    checkScreenSize();
    window.addEventListener('resize', checkScreenSize);
    return () => window.removeEventListener('resize', checkScreenSize);
  }, []);

  const [writingStyle, setWritingStyle] = useState<WritingStyleSettings>({
    language_style: 'formal',
    output_format: 'markdown',
    auto_continue: true,
    auto_continue_length: 500,
    creativity: 50,
    max_length: 2000
  });

  const [privacy, setPrivacy] = useState<PrivacySettings>({
    profile_visible: true,
    books_visible: true
  });

  const loadSettings = useCallback(async () => {
    try {
      const settings = await userSettingsService.getUserSettings();
      setWritingStyle(settings.writing_style);
      setPrivacy(settings.privacy);
    } catch (error) {
      message.error('加载设置失败');
    }
  }, []);

  const loadAllStyles = useCallback(async () => {
    try {
      const styles = await languageStyleService.getAllStyles();
      setAllStyles(styles);
    } catch (error) {
      console.error('加载语言风格失败', error);
    }
  }, []);

  const loadAllTemplates = useCallback(async () => {
    try {
      const templates = await aiConfigService.getWritingTemplates(0, 100, templateTypeFilter);
      setAllTemplates(templates);
    } catch (error) {
      console.error('加载写作模板失败', error);
    }
  }, [templateTypeFilter]);

  useEffect(() => {
    const init = async () => {
      await Promise.all([loadSettings(), loadAllStyles(), loadAllTemplates()]);
      setLoading(false);
    };
    init();
  }, [loadSettings, loadAllStyles, loadAllTemplates]);

  const handleSaveWritingStyle = async () => {
    setSaving(true);
    try {
      await userSettingsService.updateUserSettings({ writing_style: writingStyle });
      message.success('写作风格设置已保存');
    } catch {
      message.error('保存失败');
    } finally {
      setSaving(false);
    }
  };

  const handleSavePrivacy = async () => {
    setSaving(true);
    try {
      await userSettingsService.updateUserSettings({ privacy });
      message.success('隐私设置已保存');
    } catch {
      message.error('保存失败');
    } finally {
      setSaving(false);
    }
  };

  const handleOpenStyleModal = (style?: LanguageStyle) => {
    if (style) {
      setEditingStyle(style);
      styleForm.setFieldsValue(style);
    } else {
      setEditingStyle(null);
      styleForm.resetFields();
    }
    setStyleModalVisible(true);
  };

  const handleSaveStyle = async () => {
    try {
      const values = await styleForm.validateFields();
      if (editingStyle) {
        await languageStyleService.updateStyle(editingStyle.id, values);
        message.success('更新成功');
      } else {
        await languageStyleService.createStyle(values as LanguageStyleCreate);
        message.success('创建成功');
      }
      setStyleModalVisible(false);
      loadAllStyles();
    } catch (error) {
      message.error('保存失败');
    }
  };

  const handleDeleteStyle = async (id: string) => {
    try {
      await languageStyleService.deleteStyle(id);
      message.success('删除成功');
      if (writingStyle.language_style === `custom_${id}`) {
        setWritingStyle({ ...writingStyle, language_style: 'formal' });
      }
      loadAllStyles();
    } catch (error) {
      message.error('删除失败');
    }
  };

  const handleOpenTemplateModal = (template?: WritingTemplate) => {
    if (template) {
      setEditingTemplate(template);
      templateForm.setFieldsValue({
        ...template,
        template_type: template.template_type
      });
    } else {
      setEditingTemplate(null);
      templateForm.resetFields();
    }
    setTemplateModalVisible(true);
  };

  const handleSaveTemplate = async () => {
    try {
      const values = await templateForm.validateFields();
      if (editingTemplate) {
        await aiConfigService.updateWritingTemplate(editingTemplate.id, values);
        message.success('更新成功');
      } else {
        await aiConfigService.createWritingTemplate(values as WritingTemplateCreate);
        message.success('创建成功');
      }
      setTemplateModalVisible(false);
      loadAllTemplates();
    } catch (error) {
      message.error('保存失败');
    }
  };

  const handleDeleteTemplate = async (id: string) => {
    try {
      await aiConfigService.deleteWritingTemplate(id);
      message.success('删除成功');
      loadAllTemplates();
    } catch (error) {
      message.error('删除失败');
    }
  };

  if (loading) {
    return (
      <Layout style={{ minHeight: '100vh', background: '#f5f5f5', justifyContent: 'center', alignItems: 'center' }}>
        <Spin size="large" />
      </Layout>
    );
  }

  const customStyles = allStyles.filter(s => !s.is_preset);
  const presetStyles = allStyles.filter(s => s.is_preset);

  const tabItems = [
    {
      key: 'writing-style',
      label: (
        <span style={{ display: 'flex', alignItems: 'center', gap: '10px', fontSize: '14px', fontWeight: 500 }}>
          <BulbOutlined style={{ fontSize: '16px' }} />
          写作风格
        </span>
      ),
      children: (
        <Space orientation="vertical" style={{ width: '100%' }} size="large">
          <Card 
            title={
              <span style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <span style={{ 
                  width: '4px', 
                  height: '18px', 
                  background: 'linear-gradient(180deg, var(--primary-color) 0%, var(--primary-active) 100%)',
                  borderRadius: '2px'
                }} />
                <span style={{ fontWeight: 600, fontSize: '16px' }}>写作风格偏好</span>
              </span>
            }
            style={{ 
              borderRadius: 'var(--radius-lg)',
              boxShadow: 'var(--shadow-sm)',
              border: '1px solid var(--border-light)'
            }}
            styles={{ body: { padding: '28px 32px' } }}
          >
            <Form layout="vertical">
              <Form.Item 
                label={<span style={{ fontWeight: 500, color: 'var(--text-primary)' }}>语言风格</span>}
                style={{ marginBottom: '24px' }}
              >
                <Select
                  value={writingStyle.language_style}
                  onChange={(value) => setWritingStyle({ ...writingStyle, language_style: value })}
                  style={{
                    borderRadius: 'var(--radius-md)',
                    transition: 'all var(--transition-normal)'
                  }}
                  popupStyle={{
                    borderRadius: 'var(--radius-md)'
                  }}
                >
                  {presetStyles.map(style => (
                    <Option key={style.id} value={style.id}>
                      {style.name}
                    </Option>
                  ))}
                  {customStyles.length > 0 && <Divider style={{ margin: '8px 0' }} />}
                  {customStyles.map(style => (
                    <Option key={style.id} value={`custom_${style.id}`}>
                      {style.name}
                    </Option>
                  ))}
                </Select>
              </Form.Item>

              <Form.Item 
                label={<span style={{ fontWeight: 500, color: 'var(--text-primary)' }}>输出格式</span>}
                style={{ marginBottom: '24px' }}
              >
                <Select
                  value={writingStyle.output_format}
                  onChange={(value) => setWritingStyle({ ...writingStyle, output_format: value })}
                  style={{
                    borderRadius: 'var(--radius-md)',
                    transition: 'all var(--transition-normal)'
                  }}
                  popupStyle={{
                    borderRadius: 'var(--radius-md)'
                  }}
                >
                  <Option value="plain">纯文本</Option>
                  <Option value="markdown">Markdown</Option>
                  <Option value="script">剧本格式</Option>
                </Select>
              </Form.Item>

              <Form.Item 
                label={<span style={{ fontWeight: 500, color: 'var(--text-primary)' }}>自动续写</span>}
                style={{ marginBottom: '24px' }}
              >
                <Space orientation="vertical" style={{ width: '100%' }}>
                  <Switch
                    checked={writingStyle.auto_continue}
                    onChange={(checked) => setWritingStyle({ ...writingStyle, auto_continue: checked })}
                    checkedChildren="开启"
                    unCheckedChildren="关闭"
                    style={{ 
                      background: writingStyle.auto_continue 
                        ? 'linear-gradient(135deg, var(--primary-color) 0%, var(--primary-active) 100%)' 
                        : undefined 
                    }}
                  />
                  {writingStyle.auto_continue && (
                    <Slider
                      value={writingStyle.auto_continue_length}
                      min={200}
                      max={2000}
                      step={100}
                      onChange={(value) => setWritingStyle({ ...writingStyle, auto_continue_length: value })}
                      marks={{
                        200: '200字',
                        1000: '1000字',
                        2000: '2000字'
                      }}
                      style={{ marginTop: '12px' }}
                    />
                  )}
                </Space>
              </Form.Item>

              <Form.Item 
                label={<span style={{ fontWeight: 500, color: 'var(--text-primary)' }}>创造力 (0=严谨 100=创新)</span>}
                style={{ marginBottom: '24px' }}
              >
                <Slider
                  value={writingStyle.creativity}
                  min={0}
                  max={100}
                  onChange={(value) => setWritingStyle({ ...writingStyle, creativity: value })}
                  marks={{
                    0: '严谨',
                    50: '平衡',
                    100: '创新'
                  }}
                  styles={{
                    track: {
                      background: 'linear-gradient(90deg, var(--primary-color) 0%, var(--primary-active) 100%)'
                    }
                  }}
                />
              </Form.Item>

              <Form.Item 
                label={<span style={{ fontWeight: 500, color: 'var(--text-primary)' }}>单次输出最大长度</span>}
                style={{ marginBottom: '28px' }}
              >
                <Slider
                  value={writingStyle.max_length}
                  min={500}
                  max={5000}
                  step={100}
                  onChange={(value) => setWritingStyle({ ...writingStyle, max_length: value })}
                  marks={{
                    500: '500字',
                    2000: '2000字',
                    5000: '5000字'
                  }}
                  styles={{
                    track: {
                      background: 'linear-gradient(90deg, var(--primary-color) 0%, var(--primary-active) 100%)'
                    }
                  }}
                />
              </Form.Item>

              <WritingStylePreview settings={writingStyle} styles={allStyles} />

              <Button 
                type="primary" 
                onClick={handleSaveWritingStyle} 
                loading={saving} 
                style={{ 
                  marginTop: '28px',
                  borderRadius: 'var(--radius-lg)',
                  background: 'linear-gradient(135deg, var(--primary-color) 0%, var(--primary-active) 100%)',
                  border: 'none',
                  boxShadow: 'var(--shadow-md)',
                  padding: '0 36px',
                  height: '46px',
                  fontWeight: 600,
                  fontSize: '15px'
                }}
              >
                保存设置
              </Button>
            </Form>
          </Card>

          <Card 
            title={
              <span style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <span style={{ 
                  width: '4px', 
                  height: '18px', 
                  background: 'linear-gradient(180deg, var(--primary-color) 0%, var(--primary-active) 100%)',
                  borderRadius: '2px'
                }} />
                <span style={{ fontWeight: 600, fontSize: '16px' }}>语言风格管理</span>
              </span>
            }
            extra={
              <Button 
                type="primary" 
                icon={<PlusOutlined />} 
                onClick={() => handleOpenStyleModal()}
                style={{
                  borderRadius: 'var(--radius-lg)',
                  background: 'linear-gradient(135deg, var(--primary-color) 0%, var(--primary-active) 100%)',
                  border: 'none',
                  boxShadow: 'var(--shadow-sm)',
                  height: '36px'
                }}
              >
                添加风格
              </Button>
            }
            style={{ 
              borderRadius: 'var(--radius-lg)',
              boxShadow: 'var(--shadow-sm)',
              border: '1px solid var(--border-light)',
              marginTop: '24px'
            }}
            bodyStyle={{ padding: '28px 32px' }}
          >
            <Text type="secondary" style={{ marginBottom: 16, display: 'block' }}>
              管理语言风格，AI 将按照你设定的风格进行写作            </Text>
            
            {allStyles.length === 0 ? (
              <Empty 
                description="暂无语言风格" 
                image={Empty.PRESENTED_IMAGE_SIMPLE}
                style={{ padding: '40px 0' }}
              />
            ) : (
              <List
                dataSource={allStyles}
                renderItem={(style) => (
                  <List.Item
                    actions={
                      style.is_preset ? [
                        <Tag color="blue" style={{ borderRadius: 'var(--radius-sm)' }}>预设</Tag>
                      ] : [
                        <Button 
                          type="link" 
                          icon={<EditOutlined />} 
                          onClick={() => handleOpenStyleModal(style)}
                          style={{ color: 'var(--primary-color)' }}
                        >
                          编辑
                        </Button>,
                        <Popconfirm
                          title="确定删除此风格？"
                          onConfirm={() => handleDeleteStyle(style.id)}
                          okText="确定"
                          cancelText="取消"
                        >
                          <Button type="link" danger icon={<DeleteOutlined />}>
                            删除
                          </Button>
                        </Popconfirm>
                      ]
                    }
                    style={{
                      padding: '16px',
                      borderRadius: 'var(--radius-md)',
                      marginBottom: '8px',
                      border: '1px solid var(--border-light)',
                      transition: 'all var(--transition-normal)'
                    }}
                    className="user-list-item"
                  >
                    <List.Item.Meta
                      title={
                        <Space>
                          <Text strong style={{ fontSize: 14 }}>{style.name}</Text>
                          {style.is_preset && <Tag color="blue" style={{ borderRadius: 'var(--radius-sm)' }}>预设</Tag>}
                          {!style.is_preset && <Tag color="green" style={{ borderRadius: 'var(--radius-sm)' }}>自定义</Tag>}
                        </Space>
                      }
                      description={
                        <Text type="secondary" style={{ fontSize: 13, lineHeight: 1.5 }}>
                          {style.description || style.prompt.substring(0, 80) + '...'}
                        </Text>
                      }
                    />
                  </List.Item>
                )}
              />
            )}
          </Card>
        </Space>
      )
    },
    {
      key: 'privacy',
      label: (
        <span style={{ display: 'flex', alignItems: 'center', gap: '10px', fontSize: '14px', fontWeight: 500 }}>
          <LockOutlined style={{ fontSize: '16px' }} />
          隐私设置
        </span>
      ),
      children: (
        <Space orientation="vertical" style={{ width: '100%' }} size="large">
          <Card 
            title={
              <span style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <span style={{ 
                  width: '4px', 
                  height: '18px', 
                  background: 'linear-gradient(180deg, var(--primary-color) 0%, var(--primary-active) 100%)',
                  borderRadius: '2px'
                }} />
                <span style={{ fontWeight: 600, fontSize: '16px' }}>隐私与可见性</span>
              </span>
            }
            style={{ 
              marginBottom: 24, 
              borderRadius: 'var(--radius-lg)',
              boxShadow: 'var(--shadow-sm)',
              border: '1px solid var(--border-light)'
            }}
            bodyStyle={{ padding: '28px 32px' }}
          >
            <Form layout="vertical">
              <Form.Item
                label={
                  <Space orientation="vertical">
                    <span>个人资料可见性</span>
                    <Text type="secondary" style={{ fontWeight: 'normal' }}>控制其他用户是否能查看你的个人信息</Text>
                  </Space>
                }
                style={{ marginBottom: '24px' }}
              >
                <Switch
                  checked={privacy.profile_visible}
                  onChange={(checked) => setPrivacy({ ...privacy, profile_visible: checked })}
                  checkedChildren="公开"
                  unCheckedChildren="私密"
                  style={{ fontSize: 14 }}
                />
                {!privacy.profile_visible && (
                  <div style={{ 
                    marginTop: 12, 
                    padding: '12px 16px', 
                    background: '#fff7e6', 
                    borderRadius: 'var(--radius-md)', 
                    border: '1px solid #ffd591'
                  }}>
                    <Text type="warning" style={{ fontSize: 13 }}>
                      开启后，其他用户将看到你的用户名显示为"匿名用户+编号"
                    </Text>
                  </div>
                )}
              </Form.Item>

              <Form.Item
                label={
                  <Space orientation="vertical">
                    <span>作品可见性</span>
                    <Text type="secondary" style={{ fontWeight: 'normal' }}>控制其他用户是否能查看你的书籍和作品</Text>
                  </Space>
                }
                style={{ marginBottom: '24px' }}
              >
                <Switch
                  checked={privacy.books_visible}
                  onChange={(checked) => setPrivacy({ ...privacy, books_visible: checked })}
                  checkedChildren="公开"
                  unCheckedChildren="私密"
                  style={{ fontSize: 14 }}
                />
                {!privacy.books_visible && (
                  <div style={{ 
                    marginTop: 12, 
                    padding: '12px 16px', 
                    background: '#fff7e6', 
                    borderRadius: 'var(--radius-md)', 
                    border: '1px solid #ffd591'
                  }}>
                    <Text type="warning" style={{ fontSize: 13 }}>
                      开启后，你的分享作品将不会在分享广场和用户主页中展示给其他用户
                    </Text>
                  </div>
                )}
              </Form.Item>

              <Button 
                type="primary" 
                onClick={handleSavePrivacy} 
                loading={saving} 
                style={{ 
                  marginTop: 8,
                  borderRadius: 'var(--radius-lg)',
                  background: 'linear-gradient(135deg, var(--primary-color) 0%, var(--primary-active) 100%)',
                  border: 'none',
                  boxShadow: 'var(--shadow-md)',
                  padding: '0 32px',
                  height: '44px',
                  fontWeight: 500
                }}
              >
                保存设置
              </Button>
            </Form>
          </Card>
          
          <Card 
            title={
              <span style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <span style={{ 
                  width: '4px', 
                  height: '18px', 
                  background: 'linear-gradient(180deg, var(--primary-color) 0%, var(--primary-active) 100%)',
                  borderRadius: '2px'
                }} />
                <span style={{ fontWeight: 600, fontSize: '16px' }}>隐私设置说明</span>
              </span>
            }
            style={{ 
              borderRadius: 'var(--radius-lg)',
              boxShadow: 'var(--shadow-sm)',
              border: '1px solid var(--border-light)'
            }}
            bodyStyle={{ padding: '28px 32px' }}
          >
            <Space orientation="vertical" style={{ width: '100%' }}>
              <div style={{ marginBottom: '16px' }}>
                <Text strong style={{ fontSize: 14 }}>个人资料可见性：</Text>
                <ul style={{ margin: '12px 0', paddingLeft: 24 }}>
                  <li style={{ marginBottom: '8px' }}><Text type="secondary">公开：其他用户可以在分享广场点击你的用户名查看你的主页，显示你的用户名和加入时间</Text></li>
                  <li><Text type="secondary">私密：其他用户只能看到“匿名用户+编号”，无法查看你的真实用户名</Text></li>
                </ul>
              </div>
              <div style={{ marginBottom: '16px' }}>
                <Text strong style={{ fontSize: 14 }}>作品可见性：</Text>
                <ul style={{ margin: '12px 0', paddingLeft: 24 }}>
                  <li style={{ marginBottom: '8px' }}><Text type="secondary">公开：你分享的作品会在分享广场中正常展示，其他用户可以查看</Text></li>
                  <li><Text type="secondary">私密：你的分享作品不会在分享广场展示，其他用户无法在你的主页看到你的作品</Text></li>
                </ul>
              </div>
              <div style={{ 
                padding: '16px', 
                background: '#e6f7ff', 
                borderRadius: 'var(--radius-md)', 
                border: '1px solid #91d5ff'
              }}>
                <Text type="secondary" style={{ fontSize: 13 }}>
                  注意：隐私设置仅影响其他用户对你的查看权限，你自己的所有内容始终可见。                </Text>
              </div>
            </Space>
          </Card>
        </Space>
      ),
    },
    {
      key: 'writing-templates',
      label: (
        <span style={{ display: 'flex', alignItems: 'center', gap: '10px', fontSize: '14px', fontWeight: 500 }}>
          <FileTextOutlined style={{ fontSize: '16px' }} />
          写作模板
        </span>
      ),
      children: (
        <Space orientation="vertical" style={{ width: '100%' }} size="large">
          <Card
            title={
              <span style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <span style={{
                  width: '4px',
                  height: '18px',
                  background: 'linear-gradient(180deg, var(--primary-color) 0%, var(--primary-active) 100%)',
                  borderRadius: '2px'
                }} />
                <span style={{ fontWeight: 600, fontSize: '16px' }}>写作模板管理</span>
              </span>
            }
            extra={
              <Button
                type="primary"
                icon={<PlusOutlined />}
                onClick={() => handleOpenTemplateModal()}
                style={{
                  borderRadius: 'var(--radius-lg)',
                  background: 'linear-gradient(135deg, var(--primary-color) 0%, var(--primary-active) 100%)',
                  border: 'none',
                  boxShadow: 'var(--shadow-sm)',
                  height: '36px'
                }}
              >
                添加模板
              </Button>
            }
            style={{
              borderRadius: 'var(--radius-lg)',
              boxShadow: 'var(--shadow-sm)',
              border: '1px solid var(--border-light)'
            }}
            bodyStyle={{ padding: '28px 32px' }}
          >
            <div style={{ marginBottom: 16 }}>
              <Text type="secondary">筛选模板类型：</Text>
              <Select
                allowClear
                placeholder="全部类型"
                style={{ width: 200, marginLeft: 8 }}
                value={templateTypeFilter}
                onChange={(value) => {
                  setTemplateTypeFilter(value);
                }}
              >
                <Option value="article">文章</Option>
                <Option value="essay">随笔</Option>
                <Option value="email">邮件</Option>
                <Option value="report">报告</Option>
                <Option value="marketing">营销</Option>
                <Option value="story">故事</Option>
              </Select>
            </div>

            <Text type="secondary" style={{ marginBottom: 16, display: 'block' }}>
              系统模板仅供查看，用户模板可进行编辑和删除
            </Text>

            {allTemplates.length === 0 ? (
              <Empty
                description="暂无写作模板"
                image={Empty.PRESENTED_IMAGE_SIMPLE}
                style={{ padding: '40px 0' }}
              />
            ) : (
              <List
                dataSource={allTemplates}
                renderItem={(template) => (
                  <List.Item
                    actions={
                      template.is_system ? [
                        <Tag color="blue" style={{ borderRadius: 'var(--radius-sm)' }}>系统</Tag>
                      ] : [
                        <Button
                          type="link"
                          icon={<EditOutlined />}
                          onClick={() => handleOpenTemplateModal(template)}
                          style={{ color: 'var(--primary-color)' }}
                        >
                          编辑
                        </Button>,
                        <Popconfirm
                          title="确定删除此模板？"
                          onConfirm={() => handleDeleteTemplate(template.id)}
                          okText="确定"
                          cancelText="取消"
                        >
                          <Button type="link" danger icon={<DeleteOutlined />}>
                            删除
                          </Button>
                        </Popconfirm>
                      ]
                    }
                    style={{
                      padding: '16px',
                      borderRadius: 'var(--radius-md)',
                      marginBottom: '8px',
                      border: '1px solid var(--border-light)',
                      transition: 'all var(--transition-normal)'
                    }}
                    className="user-list-item"
                  >
                    <List.Item.Meta
                      title={
                        <Space>
                          <Text strong style={{ fontSize: 14 }}>{template.title}</Text>
                          {template.is_system && <Tag color="blue" style={{ borderRadius: 'var(--radius-sm)' }}>系统</Tag>}
                          {!template.is_system && <Tag color="green" style={{ borderRadius: 'var(--radius-sm)' }}>用户</Tag>}
                          <Tag color="purple" style={{ borderRadius: 'var(--radius-sm)' }}>{template.template_type}</Tag>
                        </Space>
                      }
                      description={
                        <Text type="secondary" style={{ fontSize: 13, lineHeight: 1.5 }}>
                          {template.description || '暂无描述'} | 字数：{template.content.length}
                        </Text>
                      }
                    />
                  </List.Item>
                )}
              />
            )}
          </Card>
        </Space>
      )
    },
    {
      key: 'account',
      label: (
        <span style={{ display: 'flex', alignItems: 'center', gap: '10px', fontSize: '14px', fontWeight: 500 }}>
          <UserOutlined style={{ fontSize: '16px' }} />
          账户管理
        </span>
      ),
      children: (
        <Card 
          title={
            <span style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <span style={{ 
                width: '4px', 
                height: '18px', 
                background: 'linear-gradient(180deg, var(--primary-color) 0%, var(--primary-active) 100%)',
                borderRadius: '2px'
              }} />
              <span style={{ fontWeight: 600, fontSize: '16px' }}>账户信息</span>
            </span>
          }
          style={{ 
            marginBottom: 24, 
            borderRadius: 'var(--radius-lg)',
            boxShadow: 'var(--shadow-sm)',
            border: '1px solid var(--border-light)'
          }}
          bodyStyle={{ padding: '28px 32px' }}
        >
          <Form layout="vertical">
            <Form.Item 
              label="用户名"
              style={{ marginBottom: '16px' }}
            >
              <Input 
                value={user?.username || ''} 
                disabled 
                style={{
                  borderRadius: 'var(--radius-md)',
                  border: '1px solid var(--border-light)',
                  backgroundColor: 'var(--bg-secondary)'
                }}
              />
            </Form.Item>

            <Form.Item 
              label="角色"
              style={{ marginBottom: '16px' }}
            >
              <Input 
                value={user?.role === 'admin' ? '管理员' : '普通用户'} 
                disabled 
                style={{
                  borderRadius: 'var(--radius-md)',
                  border: '1px solid var(--border-light)',
                  backgroundColor: 'var(--bg-secondary)'
                }}
              />
            </Form.Item>

            <Form.Item 
              label="用户ID"
              style={{ marginBottom: '24px' }}
            >
              <Input 
                value={user?.id || ''} 
                disabled 
                style={{
                  borderRadius: 'var(--radius-md)',
                  border: '1px solid var(--border-light)',
                  backgroundColor: 'var(--bg-secondary)'
                }}
              />
            </Form.Item>

            <Divider style={{ margin: '24px 0' }} />

            <Title level={5} style={{ marginBottom: '20px' }}>安全设置</Title>

            <Space size="middle">
              <Button 
                style={{
                  borderRadius: 'var(--radius-lg)',
                  border: '1px solid var(--primary-color)',
                  color: 'var(--primary-color)',
                  padding: '0 24px',
                  height: '40px'
                }}
              >
                修改密码
              </Button>
              <Button 
                danger
                style={{
                  borderRadius: 'var(--radius-lg)',
                  padding: '0 24px',
                  height: '40px'
                }}
              >
                注销账户
              </Button>
            </Space>
          </Form>
        </Card>
      )
    }
  ];

  return (
    <Layout style={{ minHeight: '100vh', background: 'var(--bg-secondary)' }}>
      <div style={{
        background: 'var(--bg-primary)',
        padding: isMobile ? '16px' : '24px 48px',
        borderBottom: '1px solid var(--border-light)',
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        boxShadow: 'var(--shadow-sm)',
        flexDirection: isMobile ? 'row-reverse' : 'row'
      }}>
        <Button 
          type="text"
          icon={<ArrowLeftOutlined />}
          onClick={() => navigate('/')}
          style={{
            borderRadius: 'var(--radius-lg)',
            color: 'var(--text-secondary)',
            fontWeight: 500,
            padding: '0 16px',
            height: '40px',
            transition: 'all 0.3s ease'
          }}
          className="settings-back-button"
          onMouseEnter={(e) => {
            e.currentTarget.style.background = 'rgba(22, 93, 255, 0.08)';
            e.currentTarget.style.color = 'var(--primary-color)';
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.background = 'transparent';
            e.currentTarget.style.color = 'var(--text-secondary)';
          }}
        >
          返回对话
        </Button>
        <div style={{ textAlign: isMobile ? 'left' : 'right' }}>
          <Title level={2} style={{ 
            margin: 0, 
            fontWeight: 700,
            fontSize: isMobile ? '22px' : '28px',
            background: 'linear-gradient(135deg, var(--primary-color) 0%, var(--primary-active) 100%)', 
            WebkitBackgroundClip: 'text', 
            WebkitTextFillColor: 'transparent' 
          }}>设置</Title>
          <Text style={{ color: '#666', fontSize: isMobile ? '12px' : '14px', marginTop: '4px', display: 'block' }}>管理你的账户偏好和配置</Text>
        </div>
      </div>

      <Content style={{ padding: isMobile ? '16px' : '32px 48px', maxWidth: 1000, margin: '0 auto', width: '100%' }}>
        <div style={{
          background: 'var(--bg-primary)',
          borderRadius: 'var(--radius-xl)',
          boxShadow: 'var(--shadow-md)',
          overflow: 'hidden'
        }}>
          <Tabs
              tabPlacement={isMobile ? 'top' : 'left'}
              items={tabItems}
              style={{ padding: 0 }}
              styles={{
                tab: isMobile ? undefined : {
                  padding: '24px 0',
                  background: 'var(--bg-secondary)',
                  minWidth: 200
                },
                body: {
                  padding: isMobile ? '16px' : '32px',
                  minHeight: 600
                }
              }}
              tabBarStyle={isMobile ? {
                padding: '8px 16px',
                background: 'var(--bg-secondary)',
                borderBottom: '1px solid var(--border-light)'
              } : {
                padding: '16px 8px',
                background: 'linear-gradient(180deg, var(--bg-secondary) 0%, rgba(245, 247, 250, 0.5) 100%)'
              }}
              tabBarGutter={isMobile ? 16 : 8}
            />
        </div>
      </Content>

      <Modal
        title={editingStyle ? '编辑语言风格' : '创建语言风格'}
        open={styleModalVisible}
        onOk={handleSaveStyle}
        onCancel={() => setStyleModalVisible(false)}
        okText="保存"
        cancelText="取消"
        width={600}
        style={{
          borderRadius: 'var(--radius-xl)'
        }}
        okButtonProps={{
          style: {
            borderRadius: 'var(--radius-lg)',
            background: 'linear-gradient(135deg, var(--primary-color) 0%, var(--primary-active) 100%)',
            border: 'none',
            padding: '0 24px',
            height: '36px'
          }
        }}
        cancelButtonProps={{
          style: {
            borderRadius: 'var(--radius-lg)',
            padding: '0 24px',
            height: '36px'
          }
        }}
      >
        <Form form={styleForm} layout="vertical">
          <Form.Item
            name="name"
            label="风格名称"
            rules={[{ required: true, message: '请输入风格名称' }, { max: 50, message: '名称不能超过50个字符' }]}
            style={{ marginBottom: '16px' }}
          >
            <Input 
              placeholder="例如：幽默风趣、学术严谨、古风雅韵" 
              style={{
                borderRadius: 'var(--radius-md)',
                border: '1px solid var(--border-light)'
              }}
            />
          </Form.Item>
          
          <Form.Item
            name="description"
            label="风格描述"
            rules={[{ max: 200, message: '描述不能超过200个字符' }]}
            style={{ marginBottom: '16px' }}
          >
            <Input 
              placeholder="简要描述这个风格的特点（可选）" 
              style={{
                borderRadius: 'var(--radius-md)',
                border: '1px solid var(--border-light)'
              }}
            />
          </Form.Item>
          
          <Form.Item
            name="prompt"
            label="风格提示词"
            rules={[{ required: true, message: '请输入风格提示词' }, { max: 500, message: '提示词不能超过500个字符' }]}
            extra="告诉AI如何按照这个风格进行写作，例如：请使用幽默风趣的语言风格，适当加入俏皮话和比喻"
            style={{ marginBottom: '8px' }}
          >
            <TextArea
              rows={4}
              placeholder="请使用幽默风趣的语言风格，适当加入俏皮话和比喻，让文章读起来轻松愉快..."
              showCount
              maxLength={500}
              style={{
                borderRadius: 'var(--radius-md)',
                border: '1px solid var(--border-light)'
              }}
            />
          </Form.Item>
        </Form>
      </Modal>

      <Modal
        title={editingTemplate ? '编辑写作模板' : '创建写作模板'}
        open={templateModalVisible}
        onOk={handleSaveTemplate}
        onCancel={() => setTemplateModalVisible(false)}
        okText="保存"
        cancelText="取消"
        width={700}
        style={{
          borderRadius: 'var(--radius-xl)'
        }}
        okButtonProps={{
          style: {
            borderRadius: 'var(--radius-lg)',
            background: 'linear-gradient(135deg, var(--primary-color) 0%, var(--primary-active) 100%)',
            border: 'none',
            padding: '0 24px',
            height: '36px'
          }
        }}
        cancelButtonProps={{
          style: {
            borderRadius: 'var(--radius-lg)',
            padding: '0 24px',
            height: '36px'
          }
        }}
      >
        <Form form={templateForm} layout="vertical">
          <Form.Item
            name="title"
            label="模板名称"
            rules={[{ required: true, message: '请输入模板名称' }, { max: 200, message: '名称不能超过200个字符' }]}
            style={{ marginBottom: '16px' }}
          >
            <Input
              placeholder="例如：正式报告模板、创意故事模板"
              style={{
                borderRadius: 'var(--radius-md)',
                border: '1px solid var(--border-light)'
              }}
            />
          </Form.Item>

          <Form.Item
            name="description"
            label="模板描述"
            rules={[{ required: true, message: '请输入模板描述' }, { max: 500, message: '描述不能超过500个字符' }]}
            style={{ marginBottom: '16px' }}
          >
            <Input
              placeholder="简要描述这个模板的使用场景和特点"
              style={{
                borderRadius: 'var(--radius-md)',
                border: '1px solid var(--border-light)'
              }}
            />
          </Form.Item>

          <Form.Item
            name="template_type"
            label="模板类型"
            rules={[{ required: true, message: '请选择模板类型' }]}
            style={{ marginBottom: '16px' }}
          >
            <Select
              placeholder="选择模板类型"
              style={{
                borderRadius: 'var(--radius-md)',
                width: '100%'
              }}
            >
              <Option value="article">文章</Option>
              <Option value="essay">随笔</Option>
              <Option value="email">邮件</Option>
              <Option value="report">报告</Option>
              <Option value="marketing">营销</Option>
              <Option value="story">故事</Option>
            </Select>
          </Form.Item>

          <Form.Item
            name="content"
            label="模板内容"
            rules={[{ required: true, message: '请输入模板内容' }, { max: 5000, message: '内容不能超过5000个字符' }]}
            extra="模板内容将作为AI写作的基础提示词"
            style={{ marginBottom: '8px' }}
          >
            <TextArea
              rows={6}
              placeholder="请输入模板内容，这将作为AI写作的基础提示词..."
              showCount
              maxLength={5000}
              style={{
                borderRadius: 'var(--radius-md)',
                border: '1px solid var(--border-light)'
              }}
            />
          </Form.Item>

          <Form.Item
            name="tags"
            label="标签"
            style={{ marginBottom: '8px' }}
          >
            <Select
              mode="tags"
              placeholder="添加标签（可选）"
              style={{
                borderRadius: 'var(--radius-md)',
                width: '100%'
              }}
            >
            </Select>
          </Form.Item>
        </Form>
      </Modal>
    </Layout>
  );
};

export default SettingsPage;
