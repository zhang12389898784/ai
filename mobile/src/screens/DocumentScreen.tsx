import React, { useMemo, useState } from 'react';
import { Alert, FlatList, StyleSheet, View } from 'react-native';
import { Button, Card, Chip, IconButton, Text, TextInput } from 'react-native-paper';
import { useDocuments } from '../hooks/useDocuments';
import {
  exportDocxOrPdfFallback,
  shareAsText,
  shareByEmail,
  shareToWechatOrSystem,
} from '../utils/exportShare';

const DocumentScreen = () => {
  const {
    documents,
    trashDocuments,
    selectedId,
    setSelectedId,
    selectedDocument,
    searchKeyword,
    setSearchKeyword,
    createDocument,
    autoSaveContent,
    renameDocument,
    updateTags,
    deleteDocument,
    restoreDocument,
  } = useDocuments();
  const [activeTab, setActiveTab] = useState<'active' | 'trash'>('active');
  const [tagInput, setTagInput] = useState('');
  const tags = useMemo(() => selectedDocument?.tags || [], [selectedDocument?.tags]);

  return (
    <View style={styles.container}>
      <View style={styles.topBar}>
        <Button 
          mode="contained" 
          onPress={createDocument}
          contentStyle={{ height: 36 }}
          style={{ borderRadius: 18 }}
          labelStyle={{ marginVertical: 0, marginTop: 8 }}
        >
          新建草稿
        </Button>
        <Button 
          mode={activeTab === 'active' ? 'contained-tonal' : 'text'} 
          onPress={() => setActiveTab('active')}
          contentStyle={{ height: 36 }}
          style={{ borderRadius: 18 }}
          labelStyle={{ marginVertical: 0, marginTop: 8 }}
        >
          草稿箱
        </Button>
        <Button 
          mode={activeTab === 'trash' ? 'contained-tonal' : 'text'} 
          onPress={() => setActiveTab('trash')}
          contentStyle={{ height: 36 }}
          style={{ borderRadius: 18 }}
          labelStyle={{ marginVertical: 0, marginTop: 8 }}
        >
          回收站
        </Button>
      </View>

      {activeTab === 'active' ? (
        <>
          <TextInput
            mode="flat"
            underlineColor="transparent"
            activeUnderlineColor="transparent"
            placeholder="搜索文稿"
            value={searchKeyword}
            onChangeText={setSearchKeyword}
            style={styles.search}
          />
          <FlatList
            data={documents}
            keyExtractor={(item) => item.id}
            style={styles.list}
            renderItem={({ item }) => (
              <Card
                style={[styles.docItem, selectedId === item.id ? styles.docItemActive : undefined]}
                onPress={() => setSelectedId(item.id)}
              >
                <Card.Content>
                  <Text numberOfLines={1}>{item.title}</Text>
                  <Text variant="bodySmall" numberOfLines={1}>
                    {item.content || '空内容'}
                  </Text>
                  <IconButton
                    icon="delete-outline"
                    size={16}
                    onPress={() =>
                      Alert.alert('删除文稿', '确定移入回收站吗？', [
                        { text: '取消', style: 'cancel' },
                        { text: '删除', style: 'destructive', onPress: () => deleteDocument(item.id) },
                      ])
                    }
                  />
                </Card.Content>
              </Card>
            )}
          />

          {selectedDocument ? (
            <View style={styles.editorWrap}>
              <TextInput
                mode="flat"
                underlineColor="transparent"
                activeUnderlineColor="transparent"
                placeholder="输入标题..."
                value={selectedDocument.title}
                onChangeText={(value) => {
                  setSelectedId(selectedDocument.id);
                  void renameDocument(selectedDocument.id, value);
                }}
                style={styles.editorTitle}
              />
              <TextInput
                mode="flat"
                underlineColor="transparent"
                activeUnderlineColor="transparent"
                placeholder="输入标签（逗号分隔）"
                value={tagInput || selectedDocument.tags.join(',')}
                onChangeText={setTagInput}
                onBlur={() => {
                  const nextTags = (tagInput || selectedDocument.tags.join(','))
                    .split(',')
                    .map((t) => t.trim())
                    .filter(Boolean);
                  void updateTags(selectedDocument.id, nextTags);
                  setTagInput('');
                }}
                style={styles.editorTags}
              />
              <View style={styles.tagsWrap}>
                {tags.map((tag) => (
                  <Chip key={tag} compact>
                    {tag}
                  </Chip>
                ))}
              </View>
              <TextInput
                mode="flat"
                underlineColor="transparent"
                activeUnderlineColor="transparent"
                multiline
                placeholder="开始写作..."
                value={selectedDocument.content}
                onChangeText={(value) => autoSaveContent(selectedDocument.id, value)}
                style={styles.editorContent}
              />
              <View style={styles.exportBar}>
                <Button 
                  mode="outlined" 
                  compact 
                  onPress={() => shareAsText(selectedDocument.title, selectedDocument.content)}
                  style={{ borderRadius: 16 }}
                  contentStyle={{ height: 32 }}
                  labelStyle={{ marginVertical: 0, marginTop: 6 }}
                >
                  复制/导出txt
                </Button>
                <Button 
                  mode="outlined" 
                  compact 
                  onPress={() => exportDocxOrPdfFallback('docx')}
                  style={{ borderRadius: 16 }}
                  contentStyle={{ height: 32 }}
                  labelStyle={{ marginVertical: 0, marginTop: 6 }}
                >
                  导出docx
                </Button>
                <Button 
                  mode="outlined" 
                  compact 
                  onPress={() => exportDocxOrPdfFallback('pdf')}
                  style={{ borderRadius: 16 }}
                  contentStyle={{ height: 32 }}
                  labelStyle={{ marginVertical: 0, marginTop: 6 }}
                >
                  导出pdf
                </Button>
                <Button 
                  mode="contained-tonal" 
                  compact 
                  onPress={() => shareToWechatOrSystem(selectedDocument.title, selectedDocument.content)}
                  style={{ borderRadius: 16 }}
                  contentStyle={{ height: 32 }}
                  labelStyle={{ marginVertical: 0, marginTop: 6 }}
                >
                  微信/系统分享
                </Button>
                <Button 
                  mode="contained-tonal" 
                  compact 
                  onPress={() => shareByEmail(selectedDocument.title, selectedDocument.content)}
                  style={{ borderRadius: 16 }}
                  contentStyle={{ height: 32 }}
                  labelStyle={{ marginVertical: 0, marginTop: 6 }}
                >
                  邮箱分享
                </Button>
              </View>
            </View>
          ) : (
            <View style={styles.emptyWrap}>
              <Text>请选择或新建一个草稿开始编辑</Text>
            </View>
          )}
        </>
      ) : (
        <FlatList
          data={trashDocuments}
          keyExtractor={(item) => item.id}
          contentContainerStyle={styles.trashList}
          renderItem={({ item }) => (
            <Card style={styles.trashItem}>
              <Card.Content style={styles.trashItemContent}>
                <View>
                  <Text>{item.title}</Text>
                  <Text variant="bodySmall">删除时间：{item.deleted_at || '-'}</Text>
                </View>
                <Button 
                  mode="contained-tonal" 
                  onPress={() => restoreDocument(item.id)}
                  style={{ borderRadius: 16 }}
                  contentStyle={{ height: 32 }}
                  labelStyle={{ marginVertical: 0, marginTop: 6 }}
                >
                  恢复
                </Button>
              </Card.Content>
            </Card>
          )}
          ListEmptyComponent={<Text style={styles.emptyTrash}>回收站为空</Text>}
        />
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F5F7FA' },
  topBar: { flexDirection: 'row', alignItems: 'center', gap: 8, padding: 16, flexWrap: 'wrap' },
  search: { 
    marginHorizontal: 16, 
    backgroundColor: '#fff',
    borderTopLeftRadius: 12,
    borderTopRightRadius: 12,
    borderBottomLeftRadius: 12,
    borderBottomRightRadius: 12,
    overflow: 'hidden',
  },
  list: { maxHeight: 240, marginTop: 12, marginHorizontal: 16 },
  docItem: { 
    marginBottom: 12, 
    borderRadius: 16, 
    backgroundColor: '#fff',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.04,
    shadowRadius: 12,
    elevation: 2,
    borderWidth: 0,
  },
  docItemActive: { 
    borderWidth: 1.5, 
    borderColor: '#3b82f6',
    backgroundColor: '#EFF6FF',
  },
  editorWrap: { 
    flex: 1, 
    padding: 20, 
    backgroundColor: '#fff',
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    marginTop: 8,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: -4 },
    shadowOpacity: 0.04,
    shadowRadius: 16,
    elevation: 4,
  },
  editorTitle: { marginBottom: 12, backgroundColor: 'transparent', fontSize: 18 },
  editorTags: { marginBottom: 12, backgroundColor: 'transparent' },
  tagsWrap: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginBottom: 16 },
  editorContent: { flex: 1, textAlignVertical: 'top', backgroundColor: 'transparent' },
  exportBar: {
    marginTop: 16,
    flexDirection: 'column',
    gap: 10,
  },
  emptyWrap: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  trashList: { padding: 16, gap: 12 },
  trashItem: { 
    marginBottom: 12, 
    borderRadius: 16, 
    backgroundColor: '#fff',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.04,
    shadowRadius: 12,
    elevation: 2,
    borderWidth: 0,
  },
  trashItemContent: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', padding: 4 },
  emptyTrash: { textAlign: 'center', marginTop: 40, color: '#999' },
});

export default DocumentScreen;
