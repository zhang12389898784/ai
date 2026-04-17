import { useState, useCallback, useEffect } from 'react';
import { message } from 'antd';
import conversationService from '../services/conversation';
import type { Conversation } from '../services/conversation';

interface UseConversationsOptions {
  onConversationSelect?: (conversationId: string) => void;
}

export function useConversations({ onConversationSelect }: UseConversationsOptions = {}) {
  const [conversations, setConversations] = useState<Conversation[]>([]);
  const [loading, setLoading] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editingTitle, setEditingTitle] = useState('');

  const loadConversations = useCallback(async () => {
    setLoading(true);
    try {
      const convs = await conversationService.getConversations(0, 50);
      setConversations(convs);
    } catch (error) {
      console.error('加载对话列表失败:', error);
      message.error('加载对话列表失败');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadConversations();
  }, [loadConversations]);

  const createConversation = useCallback(async () => {
    const newConv = conversations.find(conv => conv.title === '新对话');

    if (newConv) {
      onConversationSelect?.(newConv.id);
      return newConv;
    }

    try {
      const conv = await conversationService.createConversation({ title: '新对话' });
      setConversations(prev => [conv, ...prev]);
      onConversationSelect?.(conv.id);
      return conv;
    } catch (error) {
      console.error('创建对话失败:', error);
      message.error('创建对话失败');
      return null;
    }
  }, [conversations, onConversationSelect]);

  const selectConversation = useCallback(async (convId: string, loadMessages: (id: string) => Promise<void>) => {
    onConversationSelect?.(convId);
    await loadMessages(convId);
  }, [onConversationSelect]);

  const updateConversationTitle = useCallback(async (convId: string, title: string) => {
    try {
      await conversationService.updateConversation(convId, { title });
      setConversations(prev =>
        prev.map(c => c.id === convId ? { ...c, title } : c)
      );
      setEditingId(null);
      setEditingTitle('');
    } catch (error) {
      console.error('更新对话失败:', error);
      message.error('更新失败');
    }
  }, []);

  const deleteConversation = useCallback(async (convId: string) => {
    try {
      await conversationService.deleteConversation(convId);
      setConversations(prev => prev.filter(c => c.id !== convId));
      message.success('删除成功');
    } catch (error) {
      console.error('删除对话失败:', error);
      message.error('删除失败');
    }
  }, []);

  const startEditing = useCallback((convId: string, currentTitle: string) => {
    setEditingId(convId);
    setEditingTitle(currentTitle);
  }, []);

  const cancelEditing = useCallback(() => {
    setEditingId(null);
    setEditingTitle('');
  }, []);

  return {
    conversations,
    loading,
    editingId,
    editingTitle,
    setEditingTitle,
    loadConversations,
    createConversation,
    selectConversation,
    updateConversationTitle,
    deleteConversation,
    startEditing,
    cancelEditing,
  };
}