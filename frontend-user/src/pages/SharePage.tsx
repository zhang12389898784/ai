import React, { useState, useEffect, useMemo, useCallback } from 'react';
import { Layout, Button, Space, Typography, Card, Avatar, Tag, Empty, message, Skeleton, Grid } from 'antd';
import { HeartOutlined, HeartFilled, ShareAltOutlined, BookOutlined, UserOutlined, MessageOutlined, ArrowLeftOutlined } from '@ant-design/icons';
import { useAuth } from '../contexts/AuthContext';
import shareService, { type Share } from '../services/share';
import { Link, useNavigate } from 'react-router-dom';

const { Content } = Layout;
const { Title, Text } = Typography;
const { useBreakpoint } = Grid;

const SharePage: React.FC = () => {
  const [shares, setShares] = useState<Share[]>([]);
  const [loading, setLoading] = useState(false);
  const [sortBy, setSortBy] = useState<'created_at' | 'like_count'>('created_at');
  const { user } = useAuth();
  const screens = useBreakpoint();
  const navigate = useNavigate();

  const loadShares = useCallback(async () => {
    setLoading(true);
    try {
      const shares = await shareService.getShares(0, 20, sortBy);
      setShares(shares);
    } catch (error) {
      console.error('加载分享列表失败:', error);
      message.error('加载分享列表失败');
    } finally {
      setLoading(false);
    }
  }, [sortBy]);

  useEffect(() => {
    loadShares();
  }, [loadShares]);

  const handleLike = useCallback(async (shareId: string, currentLikeCount: number, isLiked: boolean | undefined) => {
    try {
      if (!user) {
        message.warning('请先登录后再进行点赞操作');
        return;
      }
      
      const newIsLiked = !isLiked;
      const newLikeCount = newIsLiked ? currentLikeCount + 1 : currentLikeCount - 1;
      
      setShares(prevShares => 
        prevShares.map(share => 
          share.id === shareId 
            ? { ...share, is_liked: newIsLiked, like_count: newLikeCount }
            : share
        )
      );
      
      if (newIsLiked) {
        await shareService.likeShare(shareId);
      } else {
        await shareService.unlikeShare(shareId);
      }
    } catch (error) {
      console.error('点赞失败:', error);
      message.error('操作失败');
      setShares(prevShares => 
        prevShares.map(share => 
          share.id === shareId 
            ? { ...share, is_liked: isLiked, like_count: currentLikeCount }
            : share
        )
      );
    }
  }, [user]);

  const formatTime = useCallback((timeString: string) => {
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
  }, []);

  const renderShareCard = useCallback((share: Share) => {
    return (
      <div key={share.id} style={{ marginBottom: 24 }}>
        <Link to={`/shares/${share.id}`} style={{ textDecoration: 'none' }}>
          <Card
            hoverable
            style={{ 
              width: '100%', 
              borderRadius: 16, 
              boxShadow: '0 4px 16px rgba(0,0,0,0.08)',
              transition: 'all 0.3s ease',
              cursor: 'pointer'
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: 16, marginBottom: 16 }}>
              <Avatar 
                icon={<BookOutlined />} 
                style={{ 
                  background: 'linear-gradient(135deg, #1890ff 0%, #096dd9 100%)', 
                  width: 48, 
                  height: 48,
                  fontSize: 20 
                }} 
              />
              <div style={{ flex: 1 }}>
                <div style={{ 
                  color: '#1a1a1a', 
                  fontWeight: 600, 
                  fontSize: 18, 
                  marginBottom: 4,
                  display: '-webkit-box',
                  WebkitLineClamp: 2,
                  WebkitBoxOrient: 'vertical',
                  overflow: 'hidden'
                }}>
                  {share.book_title}
                </div>
                {share.description && (
                  <Tag color="blue" style={{ fontSize: 12, padding: '2px 8px' }}>
                    {share.description}
                  </Tag>
                )}
              </div>
            </div>

            <div style={{ 
              borderTop: '1px solid #f0f0f0', 
              paddingTop: 16, 
              display: 'flex', 
              alignItems: 'center', 
              gap: 16,
              marginTop: 16
            }}>
              <Link 
                to={`/users/${share.user_id}`}
                onClick={(e) => e.stopPropagation()}
                style={{ display: 'flex', alignItems: 'center', gap: 8, textDecoration: 'none' }}
              >
                <Avatar 
                  size="small" 
                  icon={<UserOutlined />} 
                  style={{ background: '#d9d9d9' }} 
                />
                <Text type="secondary" style={{ fontSize: 12 }}>
                  {user?.id === share.user_id ? '我' : `用户 ${share.user_id.substring(0, 8)}...`}
                </Text>
              </Link>
              <Text type="secondary" style={{ fontSize: 12 }}>
                {formatTime(share.created_at)}
              </Text>
            </div>

            <div style={{ 
              borderTop: '1px solid #f0f0f0', 
              paddingTop: 16, 
              marginTop: 16,
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center'
            }}>
              <Button
                type="text"
                icon={share.is_liked ? <HeartFilled style={{ color: '#ff4d4f' }} /> : <HeartOutlined />}
                onClick={(e) => {
                  e.stopPropagation();
                  handleLike(share.id, share.like_count, share.is_liked);
                }}
                style={{ display: 'flex', alignItems: 'center', gap: 4, fontSize: 16, color: '#595959' }}
              >
                {share.like_count}
              </Button>
              <Button
                type="text"
                icon={<ShareAltOutlined />}
                onClick={(e) => {
                  e.stopPropagation();
                  if (navigator.share) {
                    navigator.share({
                      title: `书籍分享：${share.book_title}`,
                      text: share.description || '点击查看分享详情',
                    }).catch(err => {
                      console.error('分享失败:', err);
                    });
                  }
                }}
                style={{ display: 'flex', alignItems: 'center', gap: 4, fontSize: 16, color: '#595959' }}
              >
                分享
              </Button>
            </div>
          </Card>
        </Link>
      </div>
    );
  }, [handleLike, user, formatTime]);

  return (
    <Layout style={{ minHeight: '100vh', background: '#f0f2f5' }}>
      <Content style={{ padding: '24px' }}>
        <div style={{ maxWidth: 800, margin: '0 auto' }}>
          <div style={{ marginBottom: 24 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
              <div>
                <Title level={2} style={{ marginBottom: 8 }}>分享广场</Title>
                <Text type="secondary">发现更多创作灵感</Text>
              </div>
              <Button 
                type="primary"
                icon={<ArrowLeftOutlined />}
                onClick={() => navigate('/')}
                style={{
                  borderRadius: 8,
                  background: 'linear-gradient(135deg, #1890ff 0%, #096dd9 100%)',
                  border: 'none',
                  boxShadow: '0 4px 12px rgba(24, 144, 255, 0.3)',
                  fontWeight: 500
                }}
              >
                返回对话
              </Button>
            </div>
            
            <div style={{ marginTop: 8 }}>
              <Space size="middle">
                <Button
                  type={sortBy === 'created_at' ? 'primary' : 'default'}
                  onClick={() => setSortBy('created_at')}
                  style={{
                    borderRadius: 20,
                    paddingLeft: 20,
                    paddingRight: 20,
                    height: 36,
                    fontWeight: 500,
                    background: sortBy === 'created_at' 
                      ? 'linear-gradient(135deg, #1890ff 0%, #096dd9 100%)' 
                      : '#fff',
                    border: sortBy === 'created_at' ? 'none' : '1px solid #d9d9d9',
                    boxShadow: sortBy === 'created_at' ? '0 2px 8px rgba(24, 144, 255, 0.3)' : 'none'
                  }}
                >
                  最新发布
                </Button>
                <Button
                  type={sortBy === 'like_count' ? 'primary' : 'default'}
                  onClick={() => setSortBy('like_count')}
                  style={{
                    borderRadius: 20,
                    paddingLeft: 20,
                    paddingRight: 20,
                    height: 36,
                    fontWeight: 500,
                    background: sortBy === 'like_count' 
                      ? 'linear-gradient(135deg, #1890ff 0%, #096dd9 100%)' 
                      : '#fff',
                    border: sortBy === 'like_count' ? 'none' : '1px solid #d9d9d9',
                    boxShadow: sortBy === 'like_count' ? '0 2px 8px rgba(24, 144, 255, 0.3)' : 'none'
                  }}
                >
                  热门分享
                </Button>
              </Space>
            </div>
          </div>

          {loading ? (
            <div style={{ display: 'flex', flexDirection: screens.xs ? 'column' : 'row', flexWrap: 'wrap', gap: 24 }}>
              {[1, 2, 3].map((i) => (
                <div key={i} style={{ width: screens.xs ? '100%' : screens.sm ? '48%' : screens.md ? '32%' : '24%' }}>
                  <Skeleton active paragraph={{ rows: 4 }} />
                </div>
              ))}
            </div>
          ) : shares.length === 0 ? (
            <Empty description="暂无分享，快去分享你的书籍吧" />
          ) : (
            <div style={{ display: 'flex', flexDirection: screens.xs ? 'column' : 'row', flexWrap: 'wrap', gap: 24 }}>
              {shares.map((share) => (
                <div key={share.id} style={{ width: screens.xs ? '100%' : screens.sm ? '48%' : screens.md ? '32%' : '24%' }}>
                  {renderShareCard(share)}
                </div>
              ))}
            </div>
          )}
        </div>
      </Content>
    </Layout>
  );
};

export default SharePage;
