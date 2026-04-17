import React, { useState, useEffect } from 'react';
import { Layout, Button, Space, Typography, Card, Avatar, Tag, message, Skeleton, Grid } from 'antd';
import { HeartOutlined, HeartFilled, ShareAltOutlined, BookOutlined, ArrowLeftOutlined, UserOutlined } from '@ant-design/icons';
import { useAuth } from '../contexts/AuthContext';
import shareService, { type Share } from '../services/share';
import { Link, useParams } from 'react-router-dom';

const { Content } = Layout;
const { Text } = Typography;
const { useBreakpoint } = Grid;

const ShareDetailPage: React.FC = () => {
  const { shareId } = useParams<{ shareId: string }>();
  const [share, setShare] = useState<Share | null>(null);
  const [loading, setLoading] = useState(false);
  const { user } = useAuth();
  const screens = useBreakpoint();

  const loadShare = async () => {
    if (!shareId) return;
    
    setLoading(true);
    try {
      const shareData = await shareService.getShare(shareId);
      setShare(shareData);
    } catch (error) {
      console.error('加载分享详情失败:', error);
      message.error('加载分享详情失败');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadShare();
  }, [shareId]);

  const handleLike = async () => {
    if (!share) return;
    
    try {
      if (!user) {
        message.warning('请先登录后再进行点赞操作');
        return;
      }
      
      const newIsLiked = !share.is_liked;
      const newLikeCount = newIsLiked ? share.like_count + 1 : share.like_count - 1;
      
      setShare({ ...share, is_liked: newIsLiked, like_count: newLikeCount });
      
      if (newIsLiked) {
        await shareService.likeShare(share.id);
      } else {
        await shareService.unlikeShare(share.id);
      }
    } catch (error) {
      console.error('点赞失败:', error);
      message.error('操作失败');
      setShare({ ...share, is_liked: share.is_liked, like_count: share.like_count });
    }
  };

  const formatTime = (timeString: string) => {
    const time = new Date(timeString);
    const now = new Date();
    const diff = now.getTime() - time.getTime();
    const minutes = Math.floor(diff / 60000);
    const hours = Math.floor(minutes / 60);
    const days = Math.floor(hours / 24);

    if (days > 0) return `${days}天前`;
    if (hours > 0) return `${hours}小时前`;
    if (minutes > 0) return `${minutes}分钟前`;
    return '刚刚';
  };

  if (loading) {
    return (
      <Layout style={{ minHeight: '100vh', background: '#f0f2f5' }}>
        <Content style={{ padding: '24px' }}>
          <div style={{ maxWidth: 800, margin: '0 auto' }}>
            <Skeleton active paragraph={{ rows: 4 }} />
          </div>
        </Content>
      </Layout>
    );
  }

  if (!share) {
    return (
      <Layout style={{ minHeight: '100vh', background: '#f0f2f5' }}>
        <Content style={{ padding: '24px' }}>
          <div style={{ textAlign: 'center', padding: '48px' }}>
            <Typography.Text type="secondary">分享不存在</Typography.Text>
          </div>
        </Content>
      </Layout>
    );
  }

  return (
    <Layout style={{ minHeight: '100vh', background: '#f0f2f5' }}>
      <Content style={{ padding: '24px' }}>
        <div style={{ maxWidth: 800, margin: '0 auto' }}>
          <Button
            icon={<ArrowLeftOutlined />}
            onClick={() => window.history.back()}
            style={{ marginBottom: 24 }}
          >
            返回
          </Button>

          <Card
            hoverable
            style={{ 
              width: '100%', 
              borderRadius: 20, 
              boxShadow: '0 6px 24px rgba(0,0,0,0.12)',
              transition: 'all 0.3s ease'
            }}
            actions={[
              <Button
                type="text"
                icon={share.is_liked ? <HeartFilled style={{ color: '#ff4d4f' }} /> : <HeartOutlined />}
                onClick={handleLike}
                style={{ display: 'flex', alignItems: 'center', gap: 4, fontSize: 16, color: '#595959' }}
              >
                {share.like_count} 赞
              </Button>,
              <Button
                type="text"
                icon={<ShareAltOutlined />}
                onClick={() => {
                  if (navigator.share) {
                    navigator.share({
                      title: `书籍分享：${share.book_title}`,
                      text: share.description || '点击查看分享详情',
                      url: window.location.href,
                    }).catch(err => {
                      console.error('分享失败:', err);
                    });
                  }
                }}
                style={{ display: 'flex', alignItems: 'center', gap: 4, fontSize: 16, color: '#595959' }}
              >
                分享
              </Button>
            ]}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: 20, marginBottom: 24 }}>
              <Avatar 
                icon={<BookOutlined />} 
                style={{ 
                  background: 'linear-gradient(135deg, #1890ff 0%, #096dd9 100%)', 
                  width: 64, 
                  height: 64,
                  fontSize: 28 
                }} 
              />
              <div style={{ flex: 1 }}>
                <Link to={user?.id === share.user_id ? `/writing/books/${share.book_id}` : `/public/books/${share.book_id}`} style={{ color: '#1a1a1a', fontSize: 22, fontWeight: 600, display: 'block', marginBottom: 8 }}>
                  {share.book_title}
                </Link>
                {share.description && (
                  <Tag color="blue" style={{ fontSize: 14, padding: '4px 12px' }}>
                    {share.description}
                  </Tag>
                )}
              </div>
            </div>

            <div style={{ 
              borderTop: '1px solid #f0f0f0', 
              paddingTop: 24, 
              display: 'flex', 
              alignItems: 'center', 
              gap: 24,
              marginTop: 24,
              flexWrap: screens.xs ? 'wrap' : 'nowrap'
            }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <Avatar icon={<UserOutlined />} style={{ background: '#d9d9d9' }} />
                <Text type="secondary" style={{ fontSize: 14 }}>
                  {user?.id === share.user_id ? '我' : `用户 ${share.user_id.substring(0, 8)}...`}
                </Text>
              </div>
              <Text type="secondary" style={{ fontSize: 14 }}>
                发布于 {formatTime(share.created_at)}
              </Text>
            </div>
          </Card>
        </div>
      </Content>
    </Layout>
  );
};

export default ShareDetailPage;
