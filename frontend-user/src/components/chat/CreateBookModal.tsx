import React, { useState, useEffect } from 'react';
import { Modal, Input, Typography, message } from 'antd';
import bookService from '../../services/book';
import chapterService from '../../services/chapter';

const { Text } = Typography;
const { TextArea } = Input;

interface CreateBookModalProps {
  open: boolean;
  initialContent?: string;
  onClose: () => void;
  onSuccess?: (bookId: string) => void;
}

export const CreateBookModal: React.FC<CreateBookModalProps> = ({
  open,
  initialContent = '',
  onClose,
  onSuccess,
}) => {
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (open && initialContent) {
      setTitle(initialContent.substring(0, 20));
    }
  }, [open, initialContent]);

  const handleCreate = async () => {
    if (!title.trim()) {
      message.warning('请输入文章标题');
      return;
    }

    setLoading(true);
    try {
      const book = await bookService.createBook({
        title: title.trim(),
        description: description.trim(),
      });

      await chapterService.createChapter(book.id, {
        title: title.trim(),
        content: initialContent,
      });

      message.success('创建成功');
      onSuccess?.(book.id);
      handleClose();
    } catch (error) {
      console.error('创建书籍失败:', error);
      message.error('创建失败');
    } finally {
      setLoading(false);
    }
  };

  const handleClose = () => {
    setTitle('');
    setDescription('');
    onClose();
  };

  return (
    <Modal
      title="从消息创建文章"
      open={open}
      onOk={handleCreate}
      onCancel={handleClose}
      okText="创建"
      cancelText="取消"
      confirmLoading={loading}
    >
      <div style={{ marginTop: 16 }}>
        <Text strong>文章标题</Text>
        <Input
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="请输入文章标题"
          style={{ marginTop: 8 }}
        />
      </div>
      <div style={{ marginTop: 16 }}>
        <Text strong>描述（可选）</Text>
        <TextArea
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          placeholder="请输入文章描述"
          rows={3}
          style={{ marginTop: 8 }}
        />
      </div>
      {initialContent && (
        <div style={{ marginTop: 16, padding: 12, background: '#f5f5f5', borderRadius: 6 }}>
          <Text strong style={{ fontSize: 13 }}>内容预览：</Text>
          <Text type="secondary" style={{ fontSize: 12, display: 'block', marginTop: 8 }}>
            {initialContent.substring(0, 100)}
            {initialContent.length > 100 ? '...' : ''}
          </Text>
        </div>
      )}
    </Modal>
  );
};