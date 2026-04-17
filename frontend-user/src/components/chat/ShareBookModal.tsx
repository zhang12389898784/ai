import React, { useState } from 'react';
import { Modal, Input, Typography, message } from 'antd';
import shareService from '../../services/share';

const { Text } = Typography;
const { TextArea } = Input;

interface ShareBookModalProps {
  open: boolean;
  bookTitle: string;
  bookId?: string;
  onClose: () => void;
  onSuccess?: () => void;
}

export const ShareBookModal: React.FC<ShareBookModalProps> = ({
  open,
  bookTitle,
  bookId,
  onClose,
  onSuccess,
}) => {
  const [description, setDescription] = useState('');
  const [loading, setLoading] = useState(false);

  const handleShare = async () => {
    if (!bookId || !bookTitle.trim()) {
      message.warning('请先选择要分享的书籍');
      return;
    }

    setLoading(true);
    try {
      await shareService.createShare({
        book_id: bookId,
        description: description.trim(),
      });

      message.success('分享成功');
      onSuccess?.();
      handleClose();
    } catch (error) {
      console.error('分享失败:', error);
      message.error('分享失败');
    } finally {
      setLoading(false);
    }
  };

  const handleClose = () => {
    setDescription('');
    onClose();
  };

  return (
    <Modal
      title="分享书籍"
      open={open}
      onOk={handleShare}
      onCancel={handleClose}
      okText="分享"
      cancelText="取消"
      confirmLoading={loading}
    >
      <div style={{ marginTop: 16 }}>
        <Text strong>书籍标题</Text>
        <Input
          value={bookTitle}
          placeholder="请输入书籍标题"
          style={{ marginTop: 8 }}
          disabled
        />
      </div>
      <div style={{ marginTop: 16 }}>
        <Text strong>分享描述（可选）</Text>
        <TextArea
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          placeholder="请输入分享描述"
          rows={3}
          style={{ marginTop: 8 }}
        />
      </div>
    </Modal>
  );
};