import { useCallback, useEffect, useRef, useState } from 'react';
import { Alert } from 'react-native';
import documentService, { type DocumentItem } from '../services/document';

export function useDocuments() {
  const [documents, setDocuments] = useState<DocumentItem[]>([]);
  const [trashDocuments, setTrashDocuments] = useState<DocumentItem[]>([]);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [searchKeyword, setSearchKeyword] = useState('');
  const [loading, setLoading] = useState(false);
  const saveTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const loadDocuments = useCallback(async () => {
    setLoading(true);
    try {
      const [activeDocs, trashDocs] = await Promise.all([
        documentService.getDocuments(false),
        documentService.getDocuments(true),
      ]);
      setDocuments(activeDocs);
      setTrashDocuments(trashDocs);
      if (!selectedId && activeDocs.length > 0) {
        setSelectedId(activeDocs[0].id);
      }
    } catch (error) {
      console.error('加载文稿失败:', error);
      Alert.alert('提示', '加载文稿失败');
    } finally {
      setLoading(false);
    }
  }, [selectedId]);

  useEffect(() => {
    loadDocuments();
  }, [loadDocuments]);

  const createDocument = useCallback(async () => {
    try {
      const doc = await documentService.createDocument({
        title: '未命名草稿',
        content: '',
        tags: [],
      });
      setDocuments((prev) => [doc, ...prev]);
      setSelectedId(doc.id);
    } catch (error) {
      console.error('新建文稿失败:', error);
      Alert.alert('提示', '新建文稿失败');
    }
  }, []);

  const updateDocumentImmediate = useCallback(async (id: string, patch: Partial<DocumentItem>) => {
    try {
      const updated = await documentService.updateDocument(id, {
        title: patch.title,
        content: patch.content,
        tags: patch.tags,
      });
      setDocuments((prev) => prev.map((doc) => (doc.id === id ? updated : doc)));
      return updated;
    } catch (error) {
      console.error('更新文稿失败:', error);
      Alert.alert('提示', '更新文稿失败');
      return null;
    }
  }, []);

  const autoSaveContent = useCallback(
    (id: string, content: string) => {
      setDocuments((prev) =>
        prev.map((doc) =>
          doc.id === id ? { ...doc, content, updated_at: new Date().toISOString() } : doc
        )
      );
      if (saveTimerRef.current) {
        clearTimeout(saveTimerRef.current);
      }
      saveTimerRef.current = setTimeout(() => {
        void updateDocumentImmediate(id, { content });
      }, 800);
    },
    [updateDocumentImmediate]
  );

  const renameDocument = useCallback(
    async (id: string, title: string) => {
      await updateDocumentImmediate(id, { title });
    },
    [updateDocumentImmediate]
  );

  const updateTags = useCallback(
    async (id: string, tags: string[]) => {
      await updateDocumentImmediate(id, { tags });
    },
    [updateDocumentImmediate]
  );

  const deleteDocument = useCallback(async (id: string) => {
    try {
      await documentService.deleteDocument(id);
      setDocuments((prev) => prev.filter((doc) => doc.id !== id));
      const deleted = documents.find((doc) => doc.id === id);
      if (deleted) {
        setTrashDocuments((prev) => [{ ...deleted, is_deleted: true }, ...prev]);
      }
      if (selectedId === id) {
        setSelectedId(null);
      }
    } catch (error) {
      console.error('删除文稿失败:', error);
      Alert.alert('提示', '删除文稿失败');
    }
  }, [documents, selectedId]);

  const restoreDocument = useCallback(async (id: string) => {
    try {
      await documentService.restoreDocument(id);
      const restored = trashDocuments.find((doc) => doc.id === id);
      setTrashDocuments((prev) => prev.filter((doc) => doc.id !== id));
      if (restored) {
        setDocuments((prev) => [{ ...restored, is_deleted: false }, ...prev]);
      }
    } catch (error) {
      console.error('恢复文稿失败:', error);
      Alert.alert('提示', '恢复文稿失败');
    }
  }, [trashDocuments]);

  const filteredDocuments = searchKeyword.trim()
    ? documents.filter(
        (doc) => doc.title.includes(searchKeyword) || doc.content.includes(searchKeyword)
      )
    : documents;

  const selectedDocument = documents.find((doc) => doc.id === selectedId) || null;

  return {
    documents: filteredDocuments,
    trashDocuments,
    selectedId,
    setSelectedId,
    selectedDocument,
    searchKeyword,
    setSearchKeyword,
    loading,
    createDocument,
    autoSaveContent,
    renameDocument,
    updateTags,
    deleteDocument,
    restoreDocument,
    reload: loadDocuments,
  };
}

