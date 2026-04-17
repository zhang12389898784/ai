import React, { useState, useEffect, useCallback } from 'react';
import { Layout, Card, Typography, List, Button, Empty, Spin, Tag, Space, message } from 'antd';
import { UserOutlined, LikeOutlined, LikeFilled, BookOutlined, ArrowLeftOutlined } from '@ant-design/icons';
import { useParams, useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import userPublicService from '../services/userPublic';
import type { PublicUserInfo, UserShare } from '../services/userPublic';
import shareService from '../services/share';

const { Content } = Layout;
const { Title, Text, Paragraph } = Typography;

const UserDetailPage: React.FC = () => {
  const { userId } = useParams<{ userId: string }>();
  const navigate = useNavigate();
  const { user } = useAuth();
  const [loading, setLoading] = useState(true);
  const [userInfo, setUserInfo] = useState<PublicUserInfo | null>(null);
  const [shares, setShares] = useState<UserShare[]>([]);
  const [sharesLoading, setSharesLoading] = useState(false);

  const loadUserInfo = useCallback(async () => {
    if (!userId) return;
    
    try {
      const info = await userPublicService.getUserPublicInfo(userId);
      setUserInfo(info);
    } catch (error) {
      message.error('获取用户信息失败');
      navigate('/shares');
    }
  }, [userId, navigate]);

  const loadUserShares = useCallback(async () => {
    if (!userId) return;
    
    setSharesLoading(true);
    try {
      const userShares = await userPublicService.getUserShares(userId);
      setShares(userShares);
    } catch (error) {
      console.error('获取用户分享失败', error);
    } finally {
      setSharesLoading(false);
    }
  }, [userId]);

  useEffect(() => {
    const init = async () => {
      await loadUserInfo();
      setLoading(false);
    };
    init();
  }, [loadUserInfo]);

  useEffect(() => {
    if (userInfo && !userInfo.is_anonymous) {
      loadUserShares();
    }
  }, [userInfo, loadUserShares]);

  const handleLike = async (shareId: string, isLiked: boolean) => {
    try {
      if (isLiked) {
        await shareService.unlikeShare(shareId);
      } else {
        await shareService.likeShare(shareId);
      }
      loadUserShares();
    } catch (error) {
      message.error('操作失败');
    }
  };

  const handleShareClick = (shareId: string) => {
    navigate(`/shares/${shareId}`);
  };

  if (loading) {
    return (
      <Layout style={{ minHeight: '100vh', background: '#f5f5f5', justifyContent: 'center', alignItems: 'center' }}>
        <Spin size="large" />
      </Layout>
    );
  }

  if (!userInfo) {
    return (
      <Layout style={{ minHeight: '100vh', background: '#f5f5f5' }}>
        <Content style={{ padding: '24px', maxWidth: 800, margin: '0 auto' }}>
          <Empty description="用户不存在" />
        </Content>
      </Layout>
    );
  }

  return (
    <Layout style={{ minHeight: '100vh', background: '#f5f5f5' }}>
      <div style={{
        background: '#fff',
        padding: '24px 48px',
        borderBottom: '1px solid #f0f0f0',
        display: 'flex',
        alignItems: 'center'
      }}>
        <Button 
          type="text" 
          icon={<ArrowLeftOutlined />} 
          onClick={() => navigate(-1)}
          style={{ marginRight: 16 }}
        >
          返回
        </Button>
        <Title level={3} style={{ margin: 0 }}>用户主页</Title>
      </div>

      <Content style={{ padding: '24px 48px', maxWidth: 900, margin: '0 auto', width: '100%' }}>
        <Card style={{ marginBottom: 24 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
            <div style={{
              width: 64,
              height: 64,
              borderRadius: '50%',
              background: userInfo.is_anonymous ? '#d9d9d9' : '#1890ff',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center'
            }}>
              <UserOutlined style={{ fontSize: 32, color: '#fff' }} />
            </div>
            <div>
              <Title level={4} style={{ margin: 0 }}>
                {userInfo.username}
                {userInfo.is_anonymous && <Tag color="default" style={{ marginLeft: 8 }}>匿名</Tag>}
                {userInfo.is_owner && <Tag color="blue" style={{ marginLeft: 8 }}>我</Tag>}
              </Title>
              {userInfo.created_at && (
                <Text type="secondary">
                  加入时间：{new Date(userInfo.created_at).toLocaleDateString()}
                </Text>
              )}
            </div>
          </div>
        </Card>

        {userInfo.is_anonymous ? (
          <Card>
            <Empty 
              description="该用户设置了隐私保护，无法查看其作品"
              image={Empty.PRESENTED_IMAGE_SIMPLE}
            />
          </Card>
        ) : (
          <Card 
            title={
              <Space>
                <BookOutlined />
                <span>分享的作品</span>
              </Space>
            }
            extra={
              <Text type="secondary">共 {shares.length} 个作品</Text>
            }
          >
            <Spin spinning={sharesLoading}>
              {shares.length === 0 ? (
                <Empty 
                  description="暂无分享的作品" 
                  image={Empty.PRESENTED_IMAGE_SIMPLE}
                />
              ) : (
                <List
                  dataSource={shares}
                  renderItem={(share) => (
                    <List.Item
                      actions={[
                        <Button
                          type="text"
                          icon={share.is_liked ? <LikeFilled style={{ color: '#1890ff' }} /> : <LikeOutlined />}
                          onClick={() => handleLike(share.id, share.is_liked || false)}
                        >
                          {share.like_count}
                        </Button>
                      ]}
                      onClick={() => handleShareClick(share.id)}
                      style={{ cursor: 'pointer' }}
                    >
                      <List.Item.Meta
                        title={share.book_title}
                        description={
                          <Space orientation="vertical" size={4}>
                            {share.description && (
                              <Text type="secondary" ellipsis style={{ maxWidth: 400 }}>
                                {share.description}
                              </Text>
                            )}
                            <Text type="secondary" style={{ fontSize: 12 }}>
                              {new Date(share.created_at).toLocaleDateString()}
                            </Text>
                          </Space>
                        }
                      />
                    </List.Item>
                  )}
                />
              )}
            </Spin>
          </Card>
        )}
      </Content>
    </Layout>
  );
};

export default UserDetailPage;
