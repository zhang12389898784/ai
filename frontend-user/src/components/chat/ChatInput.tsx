import React, { useState, useMemo, useRef, useEffect } from 'react';
import { Input, Button, Space, Select, message } from 'antd';
import type { TextAreaRef } from 'antd/es/input/TextArea';
import {
  SendOutlined,
  PaperClipOutlined,
  SearchOutlined,
  FileTextOutlined,
} from '@ant-design/icons';
import { aiConfigService } from '../../services/aiConfig';
import type { WritingTemplate } from '../../services/aiConfig';

const { TextArea } = Input;

interface ChatInputProps {
  value: string;
  onChange: (value: string) => void;
  onSend: () => void;
  onSelectTemplate: (template: { title: string; content: string } | null) => void;
  loading?: boolean;
  selectedTemplate?: { title: string; content: string } | null;
  isMobile?: boolean;
}

const CATEGORIES = [
  { value: 'all', label: '全部' },
  { value: 'article', label: '文章' },
  { value: 'essay', label: '随笔' },
  { value: 'email', label: '邮件' },
  { value: 'report', label: '报告' },
  { value: 'marketing', label: '营销' },
  { value: 'story', label: '故事' },
];

export const ChatInput: React.FC<ChatInputProps> = ({
  value,
  onChange,
  onSend,
  onSelectTemplate,
  loading = false,
  selectedTemplate = null,
  isMobile = false,
}) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [templates, setTemplates] = useState<WritingTemplate[]>([]);
  const textAreaRef = useRef<TextAreaRef>(null);

  useEffect(() => {
    const fetchTemplates = async () => {
      try {
        const data = await aiConfigService.getWritingTemplates(0, 100);
        setTemplates(data);
      } catch (error) {
        console.error('获取模板失败:', error);
      }
    };
    fetchTemplates();
  }, []);

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      onSend();
    }
  };

  const handleTemplateClick = (template: WritingTemplate) => {
    if (selectedTemplate?.title === template.title) {
      onSelectTemplate(null);
      message.success(`已取消选择模板：${template.title}`);
    } else {
      onSelectTemplate({ title: template.title, content: template.content });
      message.success(`已选择模板：${template.title}`);
    }
    setTimeout(() => {
      textAreaRef.current?.focus();
    }, 100);
  };

  // 过滤模板
  const filteredTemplates = useMemo(() => {
    return templates.filter(template => {
      const matchesSearch = template.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
                           template.description.toLowerCase().includes(searchTerm.toLowerCase());
      const matchesCategory = selectedCategory === 'all' || template.template_type === selectedCategory;
      return matchesSearch && matchesCategory;
    });
  }, [searchTerm, selectedCategory, templates]);

  const hasDraft = value.trim().length > 0;
  const placeholder = selectedTemplate
    ? `正在使用「${selectedTemplate.title}」模式，输入你的需求或内容，将与模板结合发送`
    : "发消息或输入'/'选择技能";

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
              {selectedTemplate ? `当前模式：${selectedTemplate.title}` : '选择模板后发送，能更快得到接近目标的结果'}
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
          {filteredTemplates.map((template) => {
            const active = selectedTemplate?.title === template.title;
            return (
              <Button
                key={template.id}
                type={active ? 'primary' : 'text'}
                icon={<FileTextOutlined />}
                onClick={() => handleTemplateClick(template)}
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
                title={template.description}
              >
                {template.title}
              </Button>
            );
          })}
          {filteredTemplates.length === 0 && (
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
              disabled={!hasDraft && !selectedTemplate}
            />
          </div>
          <div style={{ display: 'flex', justifyContent: 'space-between', gap: 12, color: 'var(--text-tertiary)', fontSize: 12 }}>
            <span>{selectedTemplate ? `已选择 ${selectedTemplate.title}` : '未选择模板，默认使用通用对话模式'}</span>
            <span>{value.length} 字符</span>
          </div>
        </div>
      </div>
    </div>
  );
};
