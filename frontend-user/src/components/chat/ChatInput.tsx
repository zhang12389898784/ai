import React, { useState, useMemo, useRef } from 'react';
import { Input, Button, Space, Select } from 'antd';
import type { TextAreaRef } from 'antd/es/input/TextArea';
import {
  SendOutlined,
  ThunderboltOutlined,
  FileTextOutlined,
  EditOutlined,
  MessageOutlined,
  SettingOutlined,
  AppstoreOutlined,
  PaperClipOutlined,
  SearchOutlined,
} from '@ant-design/icons';

const { TextArea } = Input;

interface ChatInputProps {
  value: string;
  onChange: (value: string) => void;
  onSend: () => void;
  onQuickAction: (action: string) => void;
  loading?: boolean;
  selectedAction?: string | null;
  isMobile?: boolean;
}

interface QuickAction {
  key: string;
  icon: React.ReactNode;
  category: string;
  description: string;
}

const QUICK_ACTIONS: QuickAction[] = [
  { key: '创意写作', icon: <ThunderboltOutlined />, category: '创意', description: '激发创意，生成独特内容' },
  { key: '文章写作', icon: <FileTextOutlined />, category: '正式', description: '撰写各类文章' },
  { key: '故事创作', icon: <EditOutlined />, category: '创意', description: '创作小说和故事' },
  { key: '诗歌创作', icon: <MessageOutlined />, category: '创意', description: '生成优美诗歌' },
  { key: '文案写作', icon: <SettingOutlined />, category: '商业', description: '撰写营销文案' },
  { key: '邮件写作', icon: <FileTextOutlined />, category: '正式', description: '撰写专业邮件' },
  { key: '演讲稿写作', icon: <AppstoreOutlined />, category: '正式', description: '撰写演讲稿' },
];

const CATEGORIES = [
  { value: 'all', label: '全部' },
  { value: '创意', label: '创意' },
  { value: '正式', label: '正式' },
  { value: '商业', label: '商业' },
];

export const ChatInput: React.FC<ChatInputProps> = ({
  value,
  onChange,
  onSend,
  onQuickAction,
  loading = false,
  selectedAction = null,
  isMobile = false,
}) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('all');
  const textAreaRef = useRef<TextAreaRef>(null);

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      onSend();
    }
  };

  // 过滤动作
  const filteredActions = useMemo(() => {
    return QUICK_ACTIONS.filter(action => {
      const matchesSearch = action.key.toLowerCase().includes(searchTerm.toLowerCase()) ||
                           action.description.toLowerCase().includes(searchTerm.toLowerCase());
      const matchesCategory = selectedCategory === 'all' || action.category === selectedCategory;
      return matchesSearch && matchesCategory;
    });
  }, [searchTerm, selectedCategory]);

  const hasDraft = value.trim().length > 0;
  const placeholder = selectedAction
    ? `正在使用「${selectedAction}」模式，补充你的要求、风格或结构偏好`
    : "发消息或输入'/'选择技能\n\n支持Markdown语法：**粗体**、*斜体*、[链接](url)等";

  return (
    <div
      style={{
        background: 'linear-gradient(180deg, rgba(245, 247, 250, 0) 0%, rgba(245, 247, 250, 0.92) 24%, var(--bg-base) 100%)',
        padding: isMobile ? '16px 16px 24px' : '20px 32px 32px',
        position: 'fixed',
        bottom: 0,
        left: isMobile ? 0 : 260,
        right: 0,
        zIndex: 5,
      }}
    >
      <div
        style={{
          maxWidth: 960,
          margin: '0 auto',
          borderRadius: 24,
          border: '1px solid rgba(255, 255, 255, 0.68)',
          background: 'rgba(255, 255, 255, 0.84)',
          boxShadow: '0 24px 48px rgba(15, 23, 42, 0.12)',
          backdropFilter: 'blur(20px)',
          WebkitBackdropFilter: 'blur(20px)',
          padding: isMobile ? 16 : 20,
        }}
      >
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: isMobile ? 'flex-start' : 'center',
            flexDirection: isMobile ? 'column' : 'row',
            flexWrap: 'wrap',
            gap: 12,
            marginBottom: 14,
          }}
        >
          <div>
            <div style={{ fontSize: 15, fontWeight: 700, color: 'var(--text-primary)' }}>创作助手</div>
            <div style={{ color: 'var(--text-secondary)', fontSize: 13, marginTop: 4 }}>
              {selectedAction ? `当前模式：${selectedAction}` : '选择模板后发送，能更快得到接近目标的结果'}
            </div>
          </div>
          <div style={{ display: 'flex', gap: 8, alignItems: 'center', width: isMobile ? '100%' : 'auto' }}>
            <Input
              placeholder="搜索模板..."
              prefix={<SearchOutlined />}
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              style={{
                flex: isMobile ? 1 : undefined,
                width: isMobile ? '100%' : 220,
                borderRadius: 'var(--radius-lg)',
                height: 36,
              }}
            />
            <Select
              value={selectedCategory}
              onChange={setSelectedCategory}
              options={CATEGORIES}
              style={{
                width: 110,
                borderRadius: 'var(--radius-lg)',
              }}
              size="middle"
            />
          </div>
        </div>

        <Space wrap size={[10, 10]} style={{ width: '100%', marginBottom: 16 }}>
          {filteredActions.map((action) => {
            const active = selectedAction === action.key;
            return (
              <Button
                key={action.key}
                type={active ? 'primary' : 'text'}
                icon={action.icon}
                onClick={() => onQuickAction(action.key)}
                style={{
                  borderRadius: 999,
                  height: 38,
                  padding: '0 16px',
                  border: active ? 'none' : '1px solid var(--border-light)',
                  background: active
                    ? 'linear-gradient(135deg, var(--primary-color) 0%, var(--primary-active) 100%)'
                    : 'var(--bg-surface)',
                  color: active ? '#fff' : 'var(--text-primary)',
                  boxShadow: active ? '0 10px 24px rgba(79, 70, 229, 0.22)' : 'none',
                }}
                title={action.description}
              >
                {action.key}
              </Button>
            );
          })}
          {filteredActions.length === 0 && (
            <div style={{ color: 'var(--text-tertiary)', padding: '10px 0' }}>
              未找到匹配的模板
            </div>
          )}
        </Space>

        <div
          style={{
            background: 'var(--bg-surface)',
            borderRadius: '20px',
            padding: '14px 16px 12px',
            border: '1px solid var(--border-light)',
            boxShadow: 'inset 0 1px 0 rgba(255, 255, 255, 0.6)',
          }}
        >
          <div style={{ marginBottom: 12, display: 'flex', justifyContent: 'flex-end', alignItems: 'center' }}>
            <span style={{ fontSize: 12, color: 'var(--text-tertiary)' }}>
              Enter 发送，Shift + Enter 换行
            </span>
          </div>

          <div style={{ display: 'flex', gap: 12, alignItems: 'flex-end', marginBottom: 8 }}>
            <Button
              type="text"
              icon={<PaperClipOutlined />}
              style={{
                borderRadius: 'var(--radius-md)',
                flexShrink: 0,
                color: 'var(--text-secondary)',
                width: 40,
                height: 40,
              }}
            />
            <TextArea
              ref={textAreaRef}
              value={value}
              onChange={(e) => onChange(e.target.value)}
              placeholder={placeholder}
              autoSize={{ minRows: 1, maxRows: 6 }}
              style={{
                flex: 1,
                border: 'none',
                background: 'transparent',
                fontSize: 15,
                resize: 'none',
                boxShadow: 'none',
                padding: 8,
              }}
              onPressEnter={handleKeyDown}
            />
            <Button
              type="primary"
              icon={<SendOutlined />}
              onClick={onSend}
              loading={loading}
              style={{
                borderRadius: 'var(--radius-lg)',
                width: 44,
                height: 44,
                background: 'linear-gradient(135deg, var(--primary-color) 0%, var(--primary-active) 100%)',
                border: 'none',
                boxShadow: '0 4px 12px rgba(22, 93, 255, 0.4)',
                flexShrink: 0,
              }}
              disabled={!hasDraft && !selectedAction}
            />
          </div>
          <div style={{ display: 'flex', justifyContent: 'space-between', gap: 12, color: 'var(--text-tertiary)', fontSize: 12 }}>
            <span>{selectedAction ? `已选择 ${selectedAction}` : '未选择模板，默认使用通用对话模式'}</span>
            <span>{value.length} 字符</span>
          </div>
        </div>
      </div>
    </div>
  );
};
