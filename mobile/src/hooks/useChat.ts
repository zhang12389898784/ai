import { useCallback, useEffect, useRef, useState } from 'react';
import { Alert } from 'react-native';
import aiService from '../services/ai';
import conversationService from '../services/conversation';

export interface ChatMessage {
  id: string;
  content: string;
  role: 'user' | 'assistant';
  timestamp: Date;
}

interface UseChatOptions {
  conversationId: string | null;
  onConversationCreated?: (id: string) => void;
}

export function useChat({ conversationId, onConversationCreated }: UseChatOptions) {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [inputValue, setInputValue] = useState('');
  const [loading, setLoading] = useState(false);
  const abortControllerRef = useRef<AbortController | null>(null);
  const lastUserPromptRef = useRef<string>('');

  const loadMessages = useCallback(async (convId: string) => {
    try {
      const msgs = await conversationService.getMessages(convId, 0, 100);
      setMessages(
        msgs.map((msg) => ({
          id: msg.id,
          content: msg.content,
          role: msg.role,
          timestamp: new Date(msg.timestamp),
        }))
      );
    } catch (error) {
      console.error('加载消息失败:', error);
      Alert.alert('提示', '加载消息失败');
    }
  }, []);

  useEffect(() => {
    if (conversationId) {
      loadMessages(conversationId);
    } else {
      setMessages([]);
    }
  }, [conversationId, loadMessages]);

  useEffect(() => {
    return () => {
      abortControllerRef.current?.abort();
    };
  }, []);

  const runAssistantGeneration = useCallback(
    async (convId: string, prompt: string, assistantMessageId: string) => {
      let fullContent = '';
      const abortController = new AbortController();
      abortControllerRef.current = abortController;

      fullContent = await aiService.generateTextStream(
        {
          prompt,
          mode: 'generate',
          max_tokens: 1500,
          model: 'deepseek-chat',
        },
        (chunk) => {
          setMessages((prev) =>
            prev.map((msg) =>
              msg.id === assistantMessageId
                ? { ...msg, content: `${msg.content}${chunk}` }
                : msg
            )
          );
        },
        abortController.signal
      );

      if (fullContent.trim()) {
        await conversationService.createMessage(convId, {
          content: fullContent,
          role: 'assistant',
          conversation_id: convId,
        });
      }
      abortControllerRef.current = null;
      return fullContent;
    },
    []
  );

  const sendMessage = useCallback(
    async (prompt: string, persistUserMessage: boolean) => {
      if (!prompt.trim() || loading) return;
      setLoading(true);

      try {
        let convId = conversationId;
        if (!convId) {
          const conv = await conversationService.createConversation({ title: '新对话' });
          convId = conv.id;
          onConversationCreated?.(conv.id);
        }

        if (persistUserMessage) {
          const localUserMessage: ChatMessage = {
            id: Date.now().toString(),
            content: prompt,
            role: 'user',
            timestamp: new Date(),
          };
          setMessages((prev) => [...prev, localUserMessage]);
          await conversationService.createMessage(convId, {
            content: prompt,
            role: 'user',
            conversation_id: convId,
          });
        }

        const assistantMessageId = `${Date.now()}-assistant`;
        const localAssistantMessage: ChatMessage = {
          id: assistantMessageId,
          content: '',
          role: 'assistant',
          timestamp: new Date(),
        };
        setMessages((prev) => [...prev, localAssistantMessage]);

        await runAssistantGeneration(convId, prompt, assistantMessageId);
      } catch (error) {
        if ((error as Error).name === 'AbortError') {
          return;
        }
        console.error('发送消息失败:', error);
        Alert.alert('提示', '发送消息失败，请检查网络或登录状态');
      } finally {
        setLoading(false);
      }
    },
    [conversationId, loading, onConversationCreated, runAssistantGeneration]
  );

  const handleSend = useCallback(async () => {
    const trimmed = inputValue.trim();
    if (!trimmed) return;
    setInputValue('');
    lastUserPromptRef.current = trimmed;
    await sendMessage(trimmed, true);
  }, [inputValue, sendMessage]);

  const sendRawPrompt = useCallback(
    async (prompt: string) => {
      const trimmed = prompt.trim();
      if (!trimmed) return;
      setInputValue('');
      lastUserPromptRef.current = trimmed;
      await sendMessage(trimmed, true);
    },
    [sendMessage]
  );

  const stopGenerating = useCallback(() => {
    abortControllerRef.current?.abort();
    abortControllerRef.current = null;
    setLoading(false);
  }, []);

  const retryLast = useCallback(async () => {
    if (loading) return;
    const prompt =
      lastUserPromptRef.current ||
      [...messages].reverse().find((msg) => msg.role === 'user')?.content ||
      '';
    if (!prompt) {
      Alert.alert('提示', '没有可重试的上一条用户消息');
      return;
    }
    setMessages((prev) => {
      const next = [...prev];
      for (let i = next.length - 1; i >= 0; i -= 1) {
        if (next[i].role === 'assistant') {
          next.splice(i, 1);
          break;
        }
      }
      return next;
    });
    await sendMessage(prompt, false);
  }, [loading, messages, sendMessage]);

  return {
    messages,
    inputValue,
    setInputValue,
    loading,
    loadMessages,
    handleSend,
    sendRawPrompt,
    stopGenerating,
    retryLast,
  };
}
