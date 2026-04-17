import { useState, useEffect, useMemo, useCallback } from 'react'
import { Card, Row, Col, Statistic, Spin, Segmented, Space, Typography, Tag } from 'antd'
import {
  UserOutlined,
  BookOutlined,
  FileTextOutlined,
  RobotOutlined,
  RiseOutlined,
  TeamOutlined,
} from '@ant-design/icons'
import ReactECharts from 'echarts-for-react'
import { adminService } from '../services/admin'
import type { DashboardStats, UserTrendResponse, ContentTrendResponse } from '../types'
import { useTheme } from '../contexts/ThemeContext'

const { Title, Text } = Typography

interface StatCardProps {
  title: string
  value: number
  icon: React.ReactNode
  color: string
  helper: string
}

function StatCard({ title, value, icon, color, helper }: StatCardProps) {
  return (
    <Card
      className="admin-stat-card"
      styles={{
        body: {
          padding: 20,
        },
      }}
    >
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 12 }}>
        <div>
          <Text style={{ color: 'var(--text-secondary)', fontSize: 13 }}>{title}</Text>
          <Statistic
            value={value}
            valueStyle={{
              fontSize: 28,
              lineHeight: 1.2,
              fontWeight: 700,
              color: 'var(--text-primary)',
              marginTop: 6,
            }}
          />
          <Text style={{ color: 'var(--text-tertiary)', fontSize: 12 }}>{helper}</Text>
        </div>
        <div
          style={{
            width: 48,
            height: 48,
            borderRadius: 16,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            color,
            background: `${color}14`,
            fontSize: 20,
            flexShrink: 0,
          }}
        >
          {icon}
        </div>
      </div>
    </Card>
  )
}

export default function DashboardPage() {
  const [stats, setStats] = useState<DashboardStats | null>(null)
  const [userTrend, setUserTrend] = useState<UserTrendResponse | null>(null)
  const [contentTrend, setContentTrend] = useState<ContentTrendResponse | null>(null)
  const [loading, setLoading] = useState(true)
  const [trendDays, setTrendDays] = useState<number>(7)
  const { resolvedTheme } = useTheme()

  const fetchData = useCallback(async () => {
    setLoading(true)
    try {
      const [statsData, userTrendData, contentTrendData] = await Promise.all([
        adminService.getDashboardStats(),
        adminService.getUserTrend(trendDays),
        adminService.getContentTrend(trendDays),
      ])
      setStats(statsData)
      setUserTrend(userTrendData)
      setContentTrend(contentTrendData)
    } catch (error) {
      console.error('Failed to fetch dashboard data:', error)
    } finally {
      setLoading(false)
    }
  }, [trendDays])

  useEffect(() => {
    fetchData()
  }, [fetchData])

  const chartTheme = useMemo(() => {
    const isDark = resolvedTheme === 'dark'
    return {
      textColor: isDark ? '#E2E8F0' : '#334155',
      subTextColor: isDark ? '#94A3B8' : '#64748B',
      splitLineColor: isDark ? 'rgba(148, 163, 184, 0.18)' : 'rgba(148, 163, 184, 0.16)',
      axisLineColor: isDark ? 'rgba(148, 163, 184, 0.35)' : 'rgba(100, 116, 139, 0.24)',
      tooltipBg: isDark ? 'rgba(15, 23, 42, 0.92)' : 'rgba(255, 255, 255, 0.96)',
      cardBg: isDark ? '#1E293B' : '#FFFFFF',
    }
  }, [resolvedTheme])

  const userTrendOption = useMemo(() => {
    if (!userTrend) return {}
    return {
      tooltip: {
        trigger: 'axis',
        backgroundColor: chartTheme.tooltipBg,
        borderColor: 'transparent',
        textStyle: {
          color: chartTheme.textColor,
        },
      },
      grid: {
        top: 24,
        left: 24,
        right: 16,
        bottom: 24,
        containLabel: true,
      },
      xAxis: {
        type: 'category',
        data: userTrend.data.map((item) => item.date),
        axisLine: { lineStyle: { color: chartTheme.axisLineColor } },
        axisLabel: { color: chartTheme.subTextColor },
      },
      yAxis: {
        type: 'value',
        axisLine: { show: false },
        splitLine: { lineStyle: { color: chartTheme.splitLineColor } },
        axisLabel: { color: chartTheme.subTextColor },
      },
      series: [
        {
          name: '新增用户',
          type: 'line',
          data: userTrend.data.map((item) => item.count),
          smooth: true,
          areaStyle: {
            color: {
              type: 'linear',
              x: 0,
              y: 0,
              x2: 0,
              y2: 1,
              colorStops: [
                { offset: 0, color: 'rgba(79, 70, 229, 0.32)' },
                { offset: 1, color: 'rgba(79, 70, 229, 0.03)' },
              ],
            },
          },
          lineStyle: {
            color: '#4F46E5',
            width: 3,
          },
          itemStyle: {
            color: '#4F46E5',
          },
          symbolSize: 8,
        },
      ],
    }
  }, [chartTheme, userTrend])

  const contentTrendOption = useMemo(() => {
    if (!contentTrend) return {}
    return {
      tooltip: {
        trigger: 'axis',
        backgroundColor: chartTheme.tooltipBg,
        borderColor: 'transparent',
        textStyle: {
          color: chartTheme.textColor,
        },
      },
      legend: {
        data: ['书籍', '章节', '分享'],
        bottom: 0,
        textStyle: {
          color: chartTheme.subTextColor,
        },
      },
      grid: {
        top: 24,
        left: 24,
        right: 16,
        bottom: 56,
        containLabel: true,
      },
      xAxis: {
        type: 'category',
        data: contentTrend.books.map((item) => item.date),
        axisLine: { lineStyle: { color: chartTheme.axisLineColor } },
        axisLabel: { color: chartTheme.subTextColor },
      },
      yAxis: {
        type: 'value',
        axisLine: { show: false },
        splitLine: { lineStyle: { color: chartTheme.splitLineColor } },
        axisLabel: { color: chartTheme.subTextColor },
      },
      series: [
        {
          name: '书籍',
          type: 'line',
          data: contentTrend.books.map((item) => item.count),
          smooth: true,
          lineStyle: { color: '#22C55E', width: 3 },
          itemStyle: { color: '#52c41a' },
          symbolSize: 7,
        },
        {
          name: '章节',
          type: 'line',
          data: contentTrend.chapters.map((item) => item.count),
          smooth: true,
          lineStyle: { color: '#F59E0B', width: 3 },
          itemStyle: { color: '#faad14' },
          symbolSize: 7,
        },
        {
          name: '分享',
          type: 'line',
          data: contentTrend.shares.map((item) => item.count),
          smooth: true,
          lineStyle: { color: '#EC4899', width: 3 },
          itemStyle: { color: '#eb2f96' },
          symbolSize: 7,
        },
      ],
    }
  }, [chartTheme, contentTrend])

  if (loading) {
    return (
      <div style={{ textAlign: 'center', padding: 100 }}>
        <Spin size="large" />
      </div>
    )
  }

  const activeUserRate =
    stats?.users.total ? `${Math.round((stats.users.active / stats.users.total) * 100)}%` : '0%'

  return (
    <div>
      <Card
        className="admin-card"
        styles={{ body: { padding: 24 } }}
        style={{ marginBottom: 20 }}
      >
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            gap: 16,
            alignItems: 'flex-start',
            flexWrap: 'wrap',
          }}
        >
          <div>
            <Text style={{ color: 'var(--primary-color)', fontWeight: 600 }}>管理概览</Text>
            <Title level={3} style={{ margin: '6px 0 8px' }}>
              AI 写作平台运行稳定，建议重点关注活跃度与内容增长
            </Title>
            <Text style={{ color: 'var(--text-secondary)', fontSize: 14 }}>
              当前面板汇总用户、内容和 AI 调用情况，便于快速判断平台运营状态。
            </Text>
          </div>
          <Space wrap size={[8, 8]}>
            <Tag color="blue" style={{ borderRadius: 999, paddingInline: 12, lineHeight: '28px' }}>
              活跃用户率 {activeUserRate}
            </Tag>
            <Tag color="green" style={{ borderRadius: 999, paddingInline: 12, lineHeight: '28px' }}>
              今日新增 {stats?.users.today_new || 0}
            </Tag>
            <Tag color="purple" style={{ borderRadius: 999, paddingInline: 12, lineHeight: '28px' }}>
              AI 调用 {stats?.ai.total_calls || 0}
            </Tag>
          </Space>
        </div>
      </Card>

      <Row gutter={[16, 16]}>
        <Col xs={24} sm={12} lg={6}>
          <StatCard
            title="总用户数"
            value={stats?.users.total || 0}
            icon={<TeamOutlined />}
            color="#1890ff"
            helper={`活跃用户 ${stats?.users.active || 0}`}
          />
        </Col>
        <Col xs={24} sm={12} lg={6}>
          <StatCard
            title="今日新增用户"
            value={stats?.users.today_new || 0}
            icon={<RiseOutlined />}
            color="#52c41a"
            helper="近 24 小时新增注册"
          />
        </Col>
        <Col xs={24} sm={12} lg={6}>
          <StatCard
            title="总书籍数"
            value={stats?.content.total_books || 0}
            icon={<BookOutlined />}
            color="#722ed1"
            helper="累计沉淀作品"
          />
        </Col>
        <Col xs={24} sm={12} lg={6}>
          <StatCard
            title="总章节数"
            value={stats?.content.total_chapters || 0}
            icon={<FileTextOutlined />}
            color="#faad14"
            helper="内容细分创作量"
          />
        </Col>
      </Row>

      <Row gutter={[16, 16]} style={{ marginTop: 16 }}>
        <Col xs={24} sm={12} lg={6}>
          <StatCard
            title="总分享数"
            value={stats?.content.total_shares || 0}
            icon={<UserOutlined />}
            color="#eb2f96"
            helper="已发起分享次数"
          />
        </Col>
        <Col xs={24} sm={12} lg={6}>
          <StatCard
            title="今日分享"
            value={stats?.content.today_shares || 0}
            icon={<RiseOutlined />}
            color="#13c2c2"
            helper="近 24 小时分享增量"
          />
        </Col>
        <Col xs={24} sm={12} lg={6}>
          <StatCard
            title="AI调用总数"
            value={stats?.ai.total_calls || 0}
            icon={<RobotOutlined />}
            color="#2f54eb"
            helper="模型累计服务次数"
          />
        </Col>
        <Col xs={24} sm={12} lg={6}>
          <StatCard
            title="今日AI调用"
            value={stats?.ai.today_calls || 0}
            icon={<RiseOutlined />}
            color="#f5222d"
            helper="近 24 小时 AI 使用量"
          />
        </Col>
      </Row>

      <div style={{ marginTop: 28, marginBottom: 16, textAlign: 'right' }}>
        <Segmented
          value={trendDays}
          options={[
            { label: '近7天', value: 7 },
            { label: '近14天', value: 14 },
            { label: '近30天', value: 30 },
          ]}
          onChange={(value) => setTrendDays(value as number)}
        />
      </div>

      <Row gutter={[16, 16]}>
        <Col xs={24} lg={12}>
          <Card className="admin-card" title="用户增长趋势" styles={{ body: { padding: 8 } }}>
            <ReactECharts option={userTrendOption} style={{ height: 300 }} />
          </Card>
        </Col>
        <Col xs={24} lg={12}>
          <Card className="admin-card" title="内容创作趋势" styles={{ body: { padding: 8 } }}>
            <ReactECharts option={contentTrendOption} style={{ height: 300 }} />
          </Card>
        </Col>
      </Row>
    </div>
  )
}
