import React, { useMemo, useState } from 'react';
import { View, StyleSheet, FlatList, KeyboardAvoidingView, Platform, Alert, Dimensions, TouchableOpacity } from 'react-native';
import { TextInput, IconButton, Card, Text, Button, Chip, Portal, Modal, Divider } from 'react-native-paper';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useAuthStore } from '../store/useAuthStore';
import { useChat } from '../hooks/useChat';
import { useConversations } from '../hooks/useConversations';
import { WRITING_TEMPLATES } from '../services/template';
import SimpleMarkdown from '../components/SimpleMarkdown';

const { width, height } = Dimensions.get('window');

const TOOL_PROMPTS: Record<string, string> = {
  rewrite: '请改写以下内容，保持原意并提升表达质量：\n',
  expand: '请扩写以下内容，补充细节、案例与逻辑：\n',
  summarize: '请缩写以下内容，保留核心信息并控制在 150 字内：\n',
  polish: '请润色以下内容，提升语言流畅度与可读性：\n',
  continue: '请基于以下内容续写，保持语气与上下文一致：\n',
  titleSummary: '请为以下内容生成 5 个标题，并给出 120 字摘要：\n',
};

const ChatScreen = () => {
  const insets = useSafeAreaInsets();
  const logout = useAuthStore((state) => state.logout);
  const [currentConversationId, setCurrentConversationId] = useState<string | null>(null);
  const [activeTool, setActiveTool] = useState<keyof typeof TOOL_PROMPTS | null>(null);
  const [activePanel, setActivePanel] = useState<'tools' | 'templates' | null>(null);
  const [isDrawerVisible, setIsDrawerVisible] = useState(false);
  const bottomInset = useMemo(() => Math.max(insets.bottom, 8), [insets.bottom]);

  const {
    conversations,
    createConversation,
    searchKeyword,
    setSearchKeyword,
    deleteConversation,
    togglePinConversation,
  } = useConversations({
    onConversationSelect: (convId) => setCurrentConversationId(convId),
  });

  const { messages, inputValue, setInputValue, loading, handleSend, sendRawPrompt, stopGenerating, retryLast } = useChat({
    conversationId: currentConversationId,
    onConversationCreated: (convId) => setCurrentConversationId(convId),
  });

  const handleApplyTool = (tool: keyof typeof TOOL_PROMPTS) => {
    setActiveTool(tool);
  };

  const handleTemplateUse = (prompt: string) => {
    const topic = inputValue.trim() || '请输入你的主题';
    setInputValue(prompt.replace('{topic}', topic));
    setActiveTool(null);
  };

  const handleSendWithTool = () => {
    if (!activeTool) {
      void handleSend();
      return;
    }
    const next = `${TOOL_PROMPTS[activeTool]}${inputValue}`;
    void sendRawPrompt(next);
    setActiveTool(null);
  };

  const latestMessage = messages[messages.length - 1];

  const renderItem = ({ item }: { item: (typeof messages)[number] }) => {
    const isStreamingAssistant = loading && item.role === 'assistant' && item.id === latestMessage?.id;

    return (
    <View style={[styles.messageContainer, item.role === 'user' ? styles.userMessage : styles.aiMessage]}>
      <Card style={[styles.card, item.role === 'user' ? styles.userCard : styles.aiCard]}>
        <Card.Content style={styles.cardContent}>
          {item.role === 'user' ? (
            <Text style={styles.userText}>{item.content}</Text>
          ) : isStreamingAssistant ? (
            <Text style={styles.aiText}>{item.content || ' '}</Text>
          ) : (
            <SimpleMarkdown content={item.content || ' '} />
          )}
        </Card.Content>
      </Card>
    </View>
    );
  };

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      keyboardVerticalOffset={Platform.OS === 'ios' ? 90 : 0}
      style={styles.container}
    >
      <View style={styles.headerBar}>
        <TouchableOpacity
          style={styles.headerAction}
          activeOpacity={0.7}
          onPress={() => setIsDrawerVisible(true)}
        >
          <IconButton icon="menu" size={22} iconColor="#111827" style={styles.headerIconButton} />
        </TouchableOpacity>
        <View style={styles.headerTitleWrap}>
          <Text style={styles.headerTitle} numberOfLines={1}>
            {conversations.find(c => c.id === currentConversationId)?.title || 'AI 写作助手'}
          </Text>
        </View>
        <TouchableOpacity
          style={styles.headerAction}
          activeOpacity={0.7}
          onPress={() => {
            createConversation();
            setIsDrawerVisible(false);
          }}
        >
          <IconButton icon="plus" size={22} iconColor="#111827" style={styles.headerIconButton} />
        </TouchableOpacity>
      </View>

      <FlatList
        data={messages}
        renderItem={renderItem}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.listContent}
        style={styles.messageList}
      />

      <View style={[styles.bottomWrap, { paddingBottom: bottomInset }]}>
        {messages.length > 0 && (
          <View style={styles.floatingActionBar}>
            {loading ? (
              <Button mode="contained-tonal" compact onPress={stopGenerating} icon="stop-circle-outline" style={styles.floatingBtn}>
                停止生成
              </Button>
            ) : (
              <Button mode="outlined" compact onPress={retryLast} icon="refresh" style={styles.floatingBtn}>
                重新生成
              </Button>
            )}
          </View>
        )}

        {activePanel && (
          <View style={styles.panelContainer}>
            <View style={styles.panelSwitchRow}>
              <Button 
                mode={activePanel === 'tools' ? 'contained-tonal' : 'text'} 
                compact 
                onPress={() => setActivePanel('tools')}
              >写作工具</Button>
              <Button
                mode={activePanel === 'templates' ? 'contained-tonal' : 'text'}
                compact
                onPress={() => setActivePanel('templates')}
              >快速模板</Button>
            </View>
            
            {activePanel === 'tools' ? (
              <FlatList
                horizontal
                showsHorizontalScrollIndicator={false}
                data={Object.keys(TOOL_PROMPTS) as (keyof typeof TOOL_PROMPTS)[]}
                keyExtractor={(item) => item}
                contentContainerStyle={styles.compactBar}
                renderItem={({ item }) => (
                  <Button
                    mode={activeTool === item ? 'contained' : 'outlined'}
                    compact
                    onPress={() => handleApplyTool(item)}
                    style={styles.compactBtn}
                  >
                    {item === 'rewrite' ? '改写' : item === 'expand' ? '扩写' : item === 'summarize' ? '缩写' : item === 'polish' ? '润色' : item === 'continue' ? '续写' : '标题摘要'}
                  </Button>
                )}
              />
            ) : (
              <FlatList
                horizontal
                showsHorizontalScrollIndicator={false}
                data={WRITING_TEMPLATES}
                keyExtractor={(item) => item.id}
                contentContainerStyle={styles.compactBar}
                renderItem={({ item }) => (
                  <Button 
                    compact 
                    mode="contained-tonal" 
                    onPress={() => handleTemplateUse(item.prompt)} 
                    style={styles.compactBtn}
                  >
                    {item.name}
                  </Button>
                )}
              />
            )}
          </View>
        )}

        <View style={styles.inputContainer}>
          <IconButton
            icon={activePanel ? 'close' : 'view-grid-plus-outline'}
            size={24}
            iconColor="#6b7280"
            onPress={() => setActivePanel(activePanel ? null : 'tools')}
            style={styles.togglePanelBtn}
          />
          <TextInput
            mode="flat"
            underlineColor="transparent"
            activeUnderlineColor="transparent"
            placeholder="输入您的写作灵感..."
            value={inputValue}
            onChangeText={setInputValue}
            style={styles.input}
            multiline
          />
          <IconButton
            icon="send-circle"
            iconColor="#3b82f6"
            size={32}
            onPress={handleSendWithTool}
            disabled={!inputValue.trim() || loading}
            style={styles.sendBtn}
          />
        </View>
      </View>

      <Portal>
        <Modal 
          visible={isDrawerVisible} 
          onDismiss={() => setIsDrawerVisible(false)} 
          contentContainerStyle={styles.drawerModal}
          style={styles.modalWrapper}
        >
          <View style={styles.drawerHeader}>
            <Text style={styles.drawerTitle}>历史会话</Text>
            <IconButton icon="close" size={20} onPress={() => setIsDrawerVisible(false)} />
          </View>
          
          <View style={styles.searchWrap}>
            <TextInput
              mode="flat"
              underlineColor="transparent"
              activeUnderlineColor="transparent"
              dense
              placeholder="搜索..."
              value={searchKeyword}
              onChangeText={setSearchKeyword}
              style={styles.searchInput}
              left={<TextInput.Icon icon="magnify" />}
            />
          </View>

          <FlatList
            data={conversations}
            keyExtractor={(item) => item.id}
            style={styles.conversationList}
            contentContainerStyle={styles.conversationListContent}
            renderItem={({ item }) => (
              <TouchableOpacity 
                style={[styles.conversationItem, item.id === currentConversationId && styles.conversationItemActive]}
                onPress={() => {
                  setCurrentConversationId(item.id);
                  setIsDrawerVisible(false);
                }}
              >
                <View style={styles.conversationContent}>
                  <Text numberOfLines={1} style={[styles.conversationText, item.id === currentConversationId && styles.conversationTextActive]}>
                    {item.title}
                  </Text>
                </View>
                <View style={styles.conversationActions}>
                  {item.is_pinned && <Chip compact style={styles.pinChip} textStyle={{fontSize: 10, marginVertical: 0}}>置顶</Chip>}
                  <IconButton
                    icon={item.is_pinned ? 'pin-off' : 'pin'}
                    size={16}
                    style={styles.actionIconBtn}
                    onPress={() => togglePinConversation(item.id, Boolean(item.is_pinned))}
                  />
                  <IconButton
                    icon="delete-outline"
                    size={16}
                    style={styles.actionIconBtn}
                    onPress={() =>
                      Alert.alert('删除会话', '确定删除该会话吗？', [
                        { text: '取消', style: 'cancel' },
                        { text: '删除', style: 'destructive', onPress: () => deleteConversation(item.id) },
                      ])
                    }
                  />
                </View>
              </TouchableOpacity>
            )}
          />
          <Divider />
          <Button 
            mode="text" 
            icon="logout" 
            onPress={logout}
            style={styles.logoutBtn}
            textColor="#ef4444"
          >
            退出登录
          </Button>
        </Modal>
      </Portal>
    </KeyboardAvoidingView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F5F7FA',
  },
  headerBar: {
    backgroundColor: '#fff',
    minHeight: 56,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 8,
    borderBottomWidth: 1,
    borderBottomColor: '#e5e7eb',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 4,
  },
  headerAction: {
    width: 48,
    height: 48,
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerIconButton: {
    margin: 0,
  },
  headerTitleWrap: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    minWidth: 0,
    paddingHorizontal: 8,
  },
  headerTitle: {
    fontSize: 17,
    fontWeight: '700',
    color: '#111827',
    textAlign: 'center',
    width: '100%',
  },
  listContent: {
    padding: 16,
    paddingBottom: 24,
  },
  messageList: {
    flex: 1,
  },
  messageContainer: {
    flexDirection: 'row',
    marginBottom: 16,
    alignItems: 'flex-end',
  },
  userMessage: {
    justifyContent: 'flex-end',
  },
  aiMessage: {
    justifyContent: 'flex-start',
  },
  card: {
    maxWidth: '95%',
    borderRadius: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.04,
    shadowRadius: 12,
    elevation: 2,
    borderWidth: 0,
  },
  userCard: {
    backgroundColor: '#3b82f6',
    borderBottomRightRadius: 4,
  },
  aiCard: {
    backgroundColor: '#fff',
    borderBottomLeftRadius: 4,
  },
  cardContent: {
    paddingVertical: 12,
    paddingHorizontal: 16,
  },
  userText: {
    color: '#fff',
    fontSize: 16,
    lineHeight: 24,
  },
  aiText: {
    color: '#374151',
    fontSize: 16,
    lineHeight: 24,
  },
  floatingActionBar: {
    position: 'absolute',
    top: -48,
    left: 0,
    right: 0,
    flexDirection: 'row',
    justifyContent: 'center',
    zIndex: 10,
  },
  floatingBtn: {
    borderRadius: 20,
    backgroundColor: '#fff',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 4,
  },
  bottomWrap: {
    backgroundColor: '#fff',
    borderTopWidth: 1,
    borderTopColor: '#f3f4f6',
  },
  panelContainer: {
    paddingTop: 8,
  },
  panelSwitchRow: {
    flexDirection: 'row',
    paddingHorizontal: 16,
    paddingBottom: 8,
    gap: 8,
  },
  compactBar: {
    paddingHorizontal: 16,
    paddingBottom: 12,
    gap: 8,
  },
  compactBtn: {
    borderRadius: 16,
  },
  inputContainer: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    paddingHorizontal: 8,
    paddingTop: 8,
    paddingBottom: Platform.OS === 'ios' ? 12 : 8,
  },
  togglePanelBtn: {
    marginBottom: 4,
  },
  input: {
    flex: 1,
    maxHeight: 120,
    minHeight: 40,
    backgroundColor: '#F5F7FA',
    borderRadius: 20,
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    paddingHorizontal: 16,
    paddingTop: 10,
    paddingBottom: 10,
    marginRight: 4,
    marginBottom: 8,
    fontSize: 15,
  },
  sendBtn: {
    marginBottom: 4,
  },
  modalWrapper: {
    justifyContent: 'flex-start',
    margin: 0,
  },
  drawerModal: {
    backgroundColor: '#fff',
    width: width * 0.85,
    height: '100%',
    paddingTop: Platform.OS === 'ios' ? 50 : 20,
    borderTopRightRadius: 24,
    borderBottomRightRadius: 24,
    shadowColor: '#000',
    shadowOffset: { width: 4, height: 0 },
    shadowOpacity: 0.1,
    shadowRadius: 24,
    elevation: 10,
  },
  drawerHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingBottom: 10,
  },
  drawerTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#1f2937',
  },
  searchWrap: {
    paddingHorizontal: 16,
    paddingBottom: 12,
  },
  searchInput: {
    backgroundColor: '#F5F7FA',
    borderRadius: 12,
    borderTopLeftRadius: 12,
    borderTopRightRadius: 12,
    height: 40,
    fontSize: 14,
  },
  conversationList: {
    flex: 1,
  },
  conversationListContent: {
    paddingHorizontal: 12,
    gap: 4,
  },
  conversationItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
    paddingHorizontal: 12,
    borderRadius: 12,
  },
  conversationItemActive: {
    backgroundColor: '#eff6ff',
  },
  conversationContent: {
    flex: 1,
  },
  conversationText: {
    fontSize: 15,
    color: '#4b5563',
  },
  conversationTextActive: {
    color: '#3b82f6',
    fontWeight: '600',
  },
  conversationActions: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  actionIconBtn: {
    margin: 0,
    width: 28,
    height: 28,
  },
  pinChip: {
    height: 24,
    backgroundColor: '#dbeafe',
  },
  logoutBtn: {
    margin: 16,
    marginBottom: Platform.OS === 'ios' ? 32 : 16,
  }
});

export default ChatScreen;
