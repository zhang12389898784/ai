import { useState, useCallback, useRef, useEffect } from 'react';
import { message } from 'antd';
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
  const [streamContent, setStreamContent] = useState('');
  const [selectedAction, setSelectedAction] = useState<string | null>(null);

  const aiMessageRef = useRef<string | null>(null);
  const abortControllerRef = useRef<AbortController | null>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    return () => {
      if (abortControllerRef.current) {
        abortControllerRef.current.abort();
      }
    };
  }, []);

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  useEffect(() => {
    if (streamContent && aiMessageRef.current) {
      setMessages(prev =>
        prev.map(msg =>
          msg.id === aiMessageRef.current
            ? { ...msg, content: streamContent }
            : msg
        )
      );
    }
  }, [streamContent]);

  const scrollToBottom = useCallback(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, []);

  const getActionPrompt = useCallback((action: string): string => {
    const prompts: Record<string, string> = {
      '创意写作': '请帮我写一篇创意短文',
      '文章写作': '请帮我写一篇关于环境保护的文章',
      '故事创作': '请帮我创作一个科幻故事',
      '诗歌创作': '请帮我写一首关于春天的诗歌',
      '文案写作': '请帮我写一段产品推广文案',
      '邮件写作': '请帮我写一封商务邮件',
      '演讲稿写作': '请帮我写一篇演讲稿',
    };
    return prompts[action] || '';
  }, []);

  const loadMessages = useCallback(async (convId: string) => {
    try {
      const msgs = await conversationService.getMessages(convId, 0, 100);
      setMessages(msgs.map(msg => ({
        id: msg.id,
        content: msg.content,
        role: msg.role,
        timestamp: new Date(msg.timestamp)
      })));
    } catch (error) {
      console.error('加载消息失败:', error);
      message.error('加载消息失败');
    }
  }, []);

  const handleSend = useCallback(async () => {
    if (!inputValue.trim() || loading) return;

    let backendContent = inputValue;
    if (selectedAction) {
      const actionPrompt = getActionPrompt(selectedAction);
      if (actionPrompt) {
        backendContent = `${actionPrompt}：${inputValue}`;
      }
    }

    const newMessage: ChatMessage = {
      id: Date.now().toString(),
      content: inputValue,
      role: 'user',
      timestamp: new Date(),
    };

    setMessages(prev => [...prev, newMessage]);
    setInputValue('');
    setLoading(true);

    try {
      let convId = conversationId;
      if (!convId) {
        const conv = await conversationService.createConversation({ title: '新对话' });
        convId = conv.id;
        onConversationCreated?.(convId);
      }

      const aiMessageId = (Date.now() + 1).toString();
      aiMessageRef.current = aiMessageId;

      const emptyAiResponse: ChatMessage = {
        id: aiMessageId,
        content: '',
        role: 'assistant',
        timestamp: new Date(),
      };
      setMessages(prev => [...prev, emptyAiResponse]);

      let currentContent = '';

      try {
        const stream = aiService.generateTextStreamGenerator({
          prompt: backendContent,
          mode: 'generate',
          max_tokens: 2000,
          model: 'deepseek-chat'
        });

        for await (const chunk of stream) {
          currentContent += chunk;
          setStreamContent(currentContent);
        }

        await conversationService.createMessage(convId, {
          content: inputValue,
          role: 'user',
          conversation_id: convId
        });

        if (currentContent) {
          await conversationService.createMessage(convId, {
            content: currentContent,
            role: 'assistant',
            conversation_id: convId
          });
        }
      } catch (streamError) {
        console.error('流式读取失败:', streamError);
        throw new Error('流式生成失败');
      }

      setLoading(false);
    } catch (error) {
      console.error('AI生成失败:', error);
      message.error('AI生成失败，请稍后重试');
      setLoading(false);
    }
  }, [inputValue, loading, selectedAction, conversationId, getActionPrompt, onConversationCreated]);

  const handleQuickAction = useCallback((action: string) => {
    setSelectedAction(action);
  }, []);

  const clearMessages = useCallback(() => {
    setMessages([]);
    setStreamContent('');
    setInputValue('');
    setSelectedAction(null);
  }, []);

  return {
    messages,
    setMessages,
    inputValue,
    setInputValue,
    loading,
    selectedAction,
    setSelectedAction,
    messagesEndRef,
    handleSend,
    handleQuickAction,
    loadMessages,
    clearMessages,
  };
}