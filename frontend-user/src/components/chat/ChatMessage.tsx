import React from 'react';
import { Card, Avatar, Button, Space, Typography } from 'antd';
import {
  UserOutlined,
  EditOutlined,
  ShareAltOutlined,
  MessageOutlined,
  CopyOutlined,
} from '@ant-design/icons';
import ReactMarkdown from 'react-markdown';

const { Text } = Typography;

export interface MessageItem {
  id: string;
  content: string;
  role: 'user' | 'assistant';
  timestamp: Date;
}

interface ChatMessageProps {
  message: MessageItem;
  onCreateBook?: (content: string) => void;
  onShareBook?: (content: string) => void;
  onRefine?: (content: string) => void;
  onCopy?: (content: string) => void;
}

export const ChatMessage: React.FC<ChatMessageProps> = ({
  message,
  onCreateBook,
  onShareBook,
  onRefine,
  onCopy,
}) => {
  const isUser = message.role === 'user';

  const handleCreateBook = () => {
    onCreateBook?.(message.content);
  };

  const handleShareBook = () => {
    onShareBook?.(message.content);
  };

  const handleRefine = () => {
    onRefine?.(message.content);
  };

  const handleCopy = () => {
    navigator.clipboard.writeText(message.content).then(() => {
      onCopy?.(message.content);
    });
  };

  const handleShare = () => {
    if (navigator.share) {
      navigator.share({
        title: 'AI生成内容',
        text: message.content,
      }).catch(err => {
        console.error('分享失败:', err);
      });
    } else {
      handleCopy();
    }
  };

  return (
    <div
      style={{
        display: 'flex',
        flexDirection: isUser ? 'row-reverse' : 'row',
        alignItems: 'flex-start',
        marginBottom: 16,
        gap: 12,
      }}
      className={`animate-fade-in ${isUser ? 'animate-slide-right' : 'animate-slide-left'}`}
      role="region"
      aria-label={isUser ? '用户消息' : 'AI助手消息'}
    >
      {!isUser && (
        <Avatar
          icon={<MessageOutlined />}
          style={{
            backgroundColor: 'var(--primary-color)',
            width: 40,
            height: 40,
            flexShrink: 0,
          }}
        />
      )}

      <Card
        style={{
          maxWidth: '78%',
          flexShrink: 0,
          background: isUser
            ? 'linear-gradient(135deg, rgba(79, 70, 229, 0.10) 0%, rgba(79, 70, 229, 0.03) 100%)'
            : 'var(--bg-surface)',
          border: isUser
            ? '1px solid rgba(79, 70, 229, 0.16)'
            : '1px solid var(--border-light)',
          borderRadius: 22,
          boxShadow: '0 12px 28px rgba(15, 23, 42, 0.06)',
        }}
        bodyStyle={{ padding: '14px 16px 12px' }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 10 }}>
          <span
            style={{
              fontSize: 12,
              fontWeight: 700,
              color: isUser ? 'var(--primary-color)' : 'var(--text-secondary)',
              letterSpacing: '0.02em',
            }}
          >
            {isUser ? '我的输入' : 'AI 回复'}
          </span>
        </div>
        <div
          style={{
            fontSize: 15,
            lineHeight: 1.75,
            color: 'var(--text-primary)',
          }}
        >
          {isUser ? (
            <div style={{ whiteSpace: 'pre-wrap', wordBreak: 'break-word' }}>
              {message.content}
            </div>
          ) : (
            <ReactMarkdown>{message.content}</ReactMarkdown>
          )}
        </div>

        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            marginTop: 8,
            paddingTop: 8,
            borderTop: '1px solid var(--border-light)',
          }}
        >
          <Text type="secondary" style={{ fontSize: 11 }}>
            {message.timestamp.toLocaleTimeString()}
          </Text>

          {!isUser && message.content && (
            <Space size="small">
              <Button
                type="text"
                size="small"
                icon={<EditOutlined />}
                onClick={handleCreateBook}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    handleCreateBook();
                  }
                }}
                style={{ color: 'var(--primary-color)' }}
                className="user-action-button"
                aria-label="创建文章"
              >
                创建文章
              </Button>
              <Button
                type="text"
                size="small"
                icon={<ShareAltOutlined />}
                onClick={handleShareBook}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    handleShareBook();
                  }
                }}
                style={{ color: 'var(--success-color)' }}
                className="user-action-button"
                aria-label="分享书籍"
              >
                分享书籍
              </Button>
              <Button
                type="text"
                size="small"
                icon={<EditOutlined />}
                onClick={handleRefine}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    handleRefine();
                  }
                }}
                style={{ color: 'var(--primary-color)' }}
                className="user-action-button"
                aria-label="修改内容"
              >
                修改
              </Button>
              <Button
                type="text"
                size="small"
                icon={<CopyOutlined />}
                onClick={handleCopy}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    handleCopy();
                  }
                }}
                style={{ color: 'var(--text-secondary)' }}
                className="user-action-button"
                aria-label="复制内容"
              >
                复制
              </Button>
              <Button
                type="text"
                size="small"
                icon={<MessageOutlined />}
                onClick={handleShare}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    handleShare();
                  }
                }}
                style={{ color: 'var(--primary-color)' }}
                className="user-action-button"
                aria-label="分享内容"
              >
                分享
              </Button>
            </Space>
          )}
        </div>
      </Card>

      {isUser && (
        <Avatar
          icon={<UserOutlined />}
          style={{
            backgroundColor: 'var(--bg-tertiary)',
            color: 'var(--text-secondary)',
            width: 40,
            height: 40,
            flexShrink: 0,
          }}
        />
      )}
    </div>
  );
};
