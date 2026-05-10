import React, { useState, useCallback, useEffect, useMemo } from 'react';
import { Layout, List, message, Button, Space, Typography } from 'antd';
import {
  ThunderboltOutlined,
  EditOutlined,
  FileTextOutlined,
  BulbOutlined,
  MenuOutlined,
} from '@ant-design/icons';
import { useNavigate } from 'react-router-dom';
import { useChat } from '../hooks/useChat';
import { useConversations } from '../hooks/useConversations';
import { useNotifications } from '../hooks/useNotifications';
import { ChatSider } from '../components/chat/ChatSider';
import { ChatMessage } from '../components/chat/ChatMessage';
import type { MessageItem } from '../components/chat/ChatMessage';
import { ChatInput } from '../components/chat/ChatInput';
import { CreateBookModal } from '../components/chat/CreateBookModal';
import { ShareBookModal } from '../components/chat/ShareBookModal';

const { Content } = Layout;
const { Title, Text } = Typography;

const EMPTY_STATE_ACTIONS = [
  { key: '创意写作', label: '创意写作', icon: <ThunderboltOutlined />, prompt: '帮我进行一轮创意写作头脑风暴，先给出3个方向。' },
  { key: '文章写作', label: '文章写作', icon: <FileTextOutlined />, prompt: '请帮我生成一篇结构完整、语言自然的文章初稿。' },
  { key: '故事创作', label: '故事创作', icon: <EditOutlined />, prompt: '请先帮我构思一个有冲突和反转的故事大纲。' },
];

const ChatPage: React.FC = () => {
  const navigate = useNavigate();
  const [currentConversationId, setCurrentConversationId] = useState<string | null>(null);
  const [isMobile, setIsMobile] = useState(false);
  const [drawerVisible, setDrawerVisible] = useState(false);
  
  // 检测屏幕尺寸
  useEffect(() => {
    const checkScreenSize = () => {
      setIsMobile(window.innerWidth < 768);
    };
    
    checkScreenSize();
    window.addEventListener('resize', checkScreenSize);
    return () => window.removeEventListener('resize', checkScreenSize);
  }, []);

  const {
    notifications,
    unreadCount,
    markAsRead,
    markAllAsRead,
  } = useNotifications();

  const {
    conversations,
    loading: conversationsLoading,
    editingId,
    editingTitle,
    setEditingTitle,
    loadConversations,
    createConversation,
    updateConversationTitle,
    deleteConversation,
    startEditing,
    cancelEditing,
  } = useConversations({
    onConversationSelect: (convId) => {
      setCurrentConversationId(convId);
    },
  });

  const {
    messages,
    inputValue,
    setInputValue,
    loading,
    selectedTemplate,
    messagesEndRef,
    handleSend,
    handleTemplateSelect,
    loadMessages,
    clearMessages,
  } = useChat({
    conversationId: currentConversationId,
    onConversationCreated: (id) => {
      setCurrentConversationId(id);
      loadConversations();
    },
  });

  useEffect(() => {
    if (currentConversationId) {
      loadMessages(currentConversationId);
    }
  }, [currentConversationId, loadMessages]);

  const handleConversationSelect = useCallback(async (conv: { id: string }) => {
    setCurrentConversationId(conv.id);
    await loadMessages(conv.id);
  }, [loadMessages]);

  const handleCreateConversation = useCallback(async () => {
    const conv = await createConversation();
    if (conv) {
      clearMessages();
    }
  }, [createConversation, clearMessages]);

  const handleCreateBook = useCallback((content: string) => {
    setSelectedMessageForBook(content);
    setCreatingBook(true);
  }, []);

  const handleShareBook = useCallback((content: string) => {
    setSelectedBookForShare({
      id: 'temp',
      title: content.substring(0, 20),
    });
    setSharingBook(true);
  }, []);

  const handleRefine = useCallback((content: string) => {
    setInputValue(`请对以下内容进行精细修改：\n${content}`);
    handleTemplateSelect({ title: '创意写作', content: '帮我进行一轮创意写作头脑风暴，先给出3个方向。' });
  }, [setInputValue, handleTemplateSelect]);

  const handleCopy = useCallback((_content: string) => {
    message.success('已复制到剪贴板');
  }, []);

  const [creatingBook, setCreatingBook] = useState(false);
  const [selectedMessageForBook, setSelectedMessageForBook] = useState<string | undefined>();

  const [sharingBook, setSharingBook] = useState(false);
  const [selectedBookForShare, setSelectedBookForShare] = useState<{ id: string; title: string } | null>(null);
  const hasMessages = messages.length > 0;
  const currentConversation = useMemo(
    () => conversations.find((item) => item.id === currentConversationId) ?? null,
    [conversations, currentConversationId]
  );

  const handleEmptyStateAction = useCallback((actionKey: string, prompt: string) => {
    handleTemplateSelect({ title: actionKey, content: prompt });
  }, [handleTemplateSelect]);

  return (
    <Layout
      style={{
        minHeight: '100vh',
        background:
          'radial-gradient(circle at top, rgba(79, 70, 229, 0.10) 0%, transparent 28%), var(--bg-base)',
        overflow: 'hidden',
      }}
    >
      <ChatSider
        conversations={conversations}
        currentConversationId={currentConversationId}
        loading={conversationsLoading}
        editingId={editingId}
        editingTitle={editingTitle}
        notifications={notifications}
        unreadCount={unreadCount}
        onConversationSelect={handleConversationSelect}
        onCreateConversation={handleCreateConversation}
        onUpdateTitle={updateConversationTitle}
        onDeleteConversation={deleteConversation}
        onStartEditing={startEditing}
        onCancelEditing={cancelEditing}
        onNotificationRead={markAsRead}
        onMarkAllRead={markAllAsRead}
        onTitleChange={setEditingTitle}
        isMobile={isMobile}
        drawerVisible={drawerVisible}
        onCloseDrawer={() => setDrawerVisible(false)}
      />

      <Layout style={{ marginLeft: isMobile ? 0 : 260, flex: 1, overflow: 'hidden' }}>
        <Content
          style={{
            padding: isMobile ? '24px 16px' : '32px 32px 24px',
            overflow: 'auto',
            paddingBottom: hasMessages ? 320 : 380,
            height: '100vh',
          }}
        >
          <div style={{ maxWidth: 960, margin: '0 auto' }}>
            <div
              style={{
                marginBottom: hasMessages ? 20 : 28,
                padding: isMobile ? '20px' : '24px 28px',
                borderRadius: 24,
                background: 'rgba(255, 255, 255, 0.72)',
                border: '1px solid rgba(255, 255, 255, 0.65)',
                boxShadow: '0 18px 48px rgba(15, 23, 42, 0.08)',
                backdropFilter: 'blur(16px)',
              }}
            >
              <Space size={12} align="start" style={{ width: '100%', justifyContent: 'space-between' }}>
                <Space align="center">
                  {isMobile && (
                    <Button
                      type="text"
                      icon={<MenuOutlined />}
                      onClick={() => setDrawerVisible(true)}
                      style={{ fontSize: '18px', marginRight: 4 }}
                    />
                  )}
                  <div>
                    <Text
                      style={{
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: 6,
                        color: 'var(--primary-color)',
                      fontWeight: 600,
                      marginBottom: 10,
                    }}
                  >
                    <BulbOutlined />
                    智能创作工作台
                  </Text>
                  <Title level={hasMessages ? 4 : 2} style={{ margin: 0, color: 'var(--text-primary)' }}>
                    {hasMessages
                      ? currentConversation?.title || '当前对话'
                      : '从一个想法开始，把灵感快速写成内容'}
                  </Title>
                  <Text
                    style={{
                      display: 'block',
                      marginTop: 8,
                      fontSize: 15,
                      lineHeight: 1.7,
                      color: 'var(--text-secondary)',
                      maxWidth: 640,
                    }}
                  >
                    {hasMessages
                      ? '继续当前创作，AI 会根据你的上下文进行续写、润色和结构优化。'
                      : '先选择一个写作模式，或直接输入需求。建议先给出主题、目标读者和文风，得到的初稿会更贴近你的预期。'}
                  </Text>
                </div>
                </Space>
                {!isMobile && (
                  <Space wrap size={[8, 8]} style={{ justifyContent: 'flex-end' }}>
                    <div className="user-stat-pill">
                      <span className="user-stat-pill__label">历史对话</span>
                      <span className="user-stat-pill__value">{conversations.length}</span>
                    </div>
                    <div className="user-stat-pill">
                      <span className="user-stat-pill__label">未读通知</span>
                      <span className="user-stat-pill__value">{unreadCount}</span>
                    </div>
                  </Space>
                )}
              </Space>
            </div>

            {!hasMessages && (
              <div className="user-empty-state-card">
                <div className="user-empty-state-card__header">
                  <Title level={4} style={{ margin: 0 }}>
                    常用创作入口
                  </Title>
                  <Text style={{ color: 'var(--text-secondary)' }}>
                    一键带入提示词，减少空白页焦虑。
                  </Text>
                </div>
                <div className="user-empty-state-grid">
                  {EMPTY_STATE_ACTIONS.map((action) => (
                    <Button
                      key={action.key}
                      type="text"
                      className="user-empty-state-action"
                      onClick={() => handleEmptyStateAction(action.key, action.prompt)}
                    >
                      <span className="user-empty-state-action__icon">{action.icon}</span>
                      <span className="user-empty-state-action__title">{action.label}</span>
                      <span className="user-empty-state-action__desc">{action.prompt}</span>
                    </Button>
                  ))}
                </div>
              </div>
            )}

            <List
              style={{ maxWidth: 920, margin: '0 auto' }}
              dataSource={messages}
              renderItem={(item: MessageItem) => (
                <List.Item style={{ padding: 0, border: 'none' }}>
                  <ChatMessage
                    message={item}
                    onCreateBook={handleCreateBook}
                    onShareBook={handleShareBook}
                    onRefine={handleRefine}
                    onCopy={handleCopy}
                  />
                </List.Item>
              )}
            />
          </div>
          <div ref={messagesEndRef} />
        </Content>

        <ChatInput
          value={inputValue}
          onChange={setInputValue}
          onSend={handleSend}
          onSelectTemplate={handleTemplateSelect}
          loading={loading}
          selectedTemplate={selectedTemplate}
          isMobile={isMobile}
        />
      </Layout>

      <CreateBookModal
        open={creatingBook}
        initialContent={selectedMessageForBook}
        onClose={() => {
          setCreatingBook(false);
          setSelectedMessageForBook(undefined);
        }}
        onSuccess={(bookId) => {
          navigate(`/writing/books/${bookId}`);
        }}
      />

      <ShareBookModal
        open={sharingBook}
        bookTitle={selectedBookForShare?.title || ''}
        bookId={selectedBookForShare?.id}
        onClose={() => {
          setSharingBook(false);
          setSelectedBookForShare(null);
        }}
        onSuccess={() => {
          navigate('/shares');
        }}
      />
    </Layout>
  );
};

export default ChatPage;
