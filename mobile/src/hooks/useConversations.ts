import { useCallback, useEffect, useState } from 'react';
import { Alert } from 'react-native';
import conversationService, { type Conversation } from '../services/conversation';

interface UseConversationsOptions {
  onConversationSelect?: (conversationId: string) => void;
}

export function useConversations({ onConversationSelect }: UseConversationsOptions = {}) {
  const [conversations, setConversations] = useState<Conversation[]>([]);
  const [loading, setLoading] = useState(false);
  const [searchKeyword, setSearchKeyword] = useState('');

  const loadConversations = useCallback(async (keyword = searchKeyword) => {
    setLoading(true);
    try {
      const convs = await conversationService.getConversations(0, 50, keyword);
      setConversations(convs);
    } catch (error) {
      console.error('加载对话列表失败:', error);
      Alert.alert('提示', '加载对话列表失败');
    } finally {
      setLoading(false);
    }
  }, [searchKeyword]);

  useEffect(() => {
    loadConversations();
  }, [loadConversations, searchKeyword]);

  const createConversation = useCallback(async () => {
    try {
      const conv = await conversationService.createConversation({ title: '新对话' });
      setConversations((prev) => [conv, ...prev]);
      onConversationSelect?.(conv.id);
      return conv;
    } catch (error) {
      console.error('创建对话失败:', error);
      Alert.alert('提示', '创建对话失败');
      return null;
    }
  }, [onConversationSelect]);

  const selectConversation = useCallback(
    (convId: string) => {
      onConversationSelect?.(convId);
    },
    [onConversationSelect]
  );

  const deleteConversation = useCallback(async (convId: string) => {
    try {
      await conversationService.deleteConversation(convId);
      setConversations((prev) => prev.filter((conv) => conv.id !== convId));
    } catch (error) {
      console.error('删除对话失败:', error);
      Alert.alert('提示', '删除对话失败');
    }
  }, []);

  const togglePinConversation = useCallback(async (convId: string, isPinned: boolean) => {
    try {
      const updated = await conversationService.setConversationPinned(convId, !isPinned);
      setConversations((prev) => {
        const next = prev.map((conv) =>
          conv.id === convId ? { ...conv, is_pinned: updated.is_pinned } : conv
        );
        next.sort((a, b) => {
          const pinDiff = Number(Boolean(b.is_pinned)) - Number(Boolean(a.is_pinned));
          if (pinDiff !== 0) return pinDiff;
          return new Date(b.updated_at).getTime() - new Date(a.updated_at).getTime();
        });
        return next;
      });
    } catch (error) {
      console.error('置顶切换失败:', error);
      Alert.alert('提示', '置顶切换失败');
    }
  }, []);

  return {
    conversations,
    loading,
    searchKeyword,
    setSearchKeyword,
    loadConversations,
    createConversation,
    selectConversation,
    deleteConversation,
    togglePinConversation,
  };
}
