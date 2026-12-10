import React, { useMemo } from 'react'
import { useNavigate } from 'react-router-dom'
import { Card, Statistic, Row, Col, Button, Empty, Tag, Space } from 'antd'
import {
  FireOutlined,
  ClockCircleOutlined,
  TrophyOutlined,
  SwapRightOutlined,
  HeartOutlined,
  BarChartOutlined,
  LineChartOutlined,
  ThunderboltOutlined,
  ArrowRightOutlined,
  CalendarOutlined,
} from '@ant-design/icons'
import dayjs from '@/plugins/dayJs'
import { useWorkoutStore } from '@/store/modules/healthStore'
import { WorkoutTypeDisplay } from '@/type'
import type { Workout } from '@/type'

import './index.scss'

/** 格式化时长（秒转分钟） */
const formatDuration = (seconds: number): string => {
  const hours = Math.floor(seconds / 3600)
  const minutes = Math.floor((seconds % 3600) / 60)
  if (hours > 0) {
    return `${hours}小时${minutes}分钟`
  }
  return `${minutes}分钟`
}

/** 格式化距离（米转公里） */
const formatDistance = (meters: number): string => {
  if (meters == null || isNaN(meters)) {
    return '0 公里'
  }
  return `${(meters / 1000).toFixed(2)} 公里`
}

/** 格式化卡路里 */
const formatEnergy = (calories: number): string => {
  return `${Math.round(calories)} 大卡`
}

/** 格式化日期 */
const formatDate = (dateString: string): string => {
  return dayjs(dateString).format('MM月DD日 HH:mm')
}

/** 格式化相对时间 */
const formatRelativeTime = (dateString: string): string => {
  const date = dayjs(dateString)
  const now = dayjs()
  const diffDays = now.diff(date, 'day')
  
  if (diffDays === 0) {
    return '今天'
  } else if (diffDays === 1) {
    return '昨天'
  } else if (diffDays < 7) {
    return `${diffDays}天前`
  } else if (diffDays < 30) {
    return `${Math.floor(diffDays / 7)}周前`
  } else {
    return date.format('MM月DD日')
  }
}

/** 关键指标卡片 */
const KeyMetricCard: React.FC<{
  title: string
  value: string | number
  icon: React.ReactNode
  color: string
  trend?: { value: number; label: string }
}> = ({ title, value, icon, color, trend }) => {
  return (
    <Card className="key-metric-card" style={{ borderLeftColor: color }}>
      <div className="key-metric-content">
        <div className="key-metric-icon" style={{ color }}>
          {icon}
        </div>
        <div className="key-metric-info">
          <div className="key-metric-title">{title}</div>
          <div className="key-metric-value" style={{ color }}>
            {value}
          </div>
          {trend && (
            <div className="key-metric-trend">
              <span>{trend.label}</span>
            </div>
          )}
        </div>
      </div>
    </Card>
  )
}

/** 数据模块入口卡片 */
const DataModuleCard: React.FC<{
  title: string
  description: string
  icon: React.ReactNode
  color: string
  count: number
  onClick: () => void
  disabled?: boolean
}> = ({ title, description, icon, color, count, onClick, disabled }) => {
  return (
    <Card
      className={`data-module-card ${disabled ? 'data-module-card--disabled' : ''}`}
      hoverable={!disabled}
      onClick={disabled ? undefined : onClick}
    >
      <div className="data-module-header">
        <div className="data-module-icon" style={{ backgroundColor: `${color}15`, color }}>
          {icon}
        </div>
        <div className="data-module-info">
          <h3 className="data-module-title">{title}</h3>
          <p className="data-module-description">{description}</p>
        </div>
      </div>
      <div className="data-module-footer">
        <div className="data-module-count">
          <span className="data-module-count-label">记录数</span>
          <span className="data-module-count-value">{count}</span>
        </div>
        {!disabled && (
          <Button
            type="text"
            icon={<ArrowRightOutlined />}
            className="data-module-action"
          >
            查看详情
          </Button>
        )}
      </div>
      {disabled && (
        <div className="data-module-badge">
          <Tag color="default">即将推出</Tag>
        </div>
      )}
    </Card>
  )
}

/** 最近活动时间线 */
const RecentActivityTimeline: React.FC<{ workouts: Workout[] }> = ({ workouts }) => {
  const recentWorkouts = useMemo(() => {
    return [...workouts]
      .sort((a, b) => {
        const timeA = dayjs(a.start_date || '').unix()
        const timeB = dayjs(b.start_date || '').unix()
        return timeB - timeA
      })
      .slice(0, 5)
  }, [workouts])

  if (recentWorkouts.length === 0) {
    return (
      <div className="recent-activity-empty">
        <Empty description="暂无最近活动" image={Empty.PRESENTED_IMAGE_SIMPLE} />
      </div>
    )
  }

  return (
    <div className="recent-activity-timeline">
      <h3 className="timeline-title">
        <CalendarOutlined /> 最近活动
      </h3>
      <div className="timeline-list">
        {recentWorkouts.map((workout, index) => {
          const display = WorkoutTypeDisplay[workout.workout_type || 'unknown'] || WorkoutTypeDisplay['unknown']
          const isLast = index === recentWorkouts.length - 1
          
          return (
            <div key={`${workout.start_date}_${index}`} className={`timeline-item ${isLast ? 'timeline-item--last' : ''}`}>
              <div className="timeline-dot" style={{ backgroundColor: display.color }} />
              <div className="timeline-content">
                <div className="timeline-header">
                  <Tag color={display.color} style={{ borderColor: display.color }}>
                    {display.icon} {display.label}
                  </Tag>
                  <span className="timeline-time">{formatRelativeTime(workout.start_date || '')}</span>
                </div>
                <div className="timeline-details">
                  <span>时长: {formatDuration(workout.duration || 0)}</span>
                  {workout.distance && workout.distance > 0 && (
                    <span>距离: {formatDistance(workout.distance)}</span>
                  )}
                  <span>消耗: {formatEnergy(workout.energy || 0)}</span>
                </div>
                <div className="timeline-date">{formatDate(workout.start_date || '')}</div>
              </div>
            </div>
          )
        })}
      </div>
    </div>
  )
}

/** 运动类型快速统计 */
const WorkoutTypeQuickStats: React.FC<{ workouts: Workout[] }> = ({ workouts }) => {
  const typeStats = useMemo(() => {
    const stats: Record<string, number> = {}
    workouts.forEach(workout => {
      const type = workout.workout_type || 'unknown'
      stats[type] = (stats[type] || 0) + 1
    })

    return Object.entries(stats)
      .map(([type, count]) => ({
        type,
        count,
        display: WorkoutTypeDisplay[type] || WorkoutTypeDisplay['unknown'],
      }))
      .sort((a, b) => b.count - a.count)
      .slice(0, 6)
  }, [workouts])

  if (typeStats.length === 0) {
    return null
  }

  const maxCount = Math.max(...typeStats.map(s => s.count), 1)

  return (
    <div className="workout-type-quick-stats">
      <h3 className="quick-stats-title">
        <BarChartOutlined /> 运动类型分布
      </h3>
      <div className="quick-stats-grid">
        {typeStats.map((stat) => {
          const percentage = (stat.count / maxCount) * 100
          return (
            <div key={stat.type} className="quick-stat-item">
              <div className="quick-stat-header">
                <span className="quick-stat-icon" style={{ color: stat.display.color }}>
                  {stat.display.icon}
                </span>
                <span className="quick-stat-label">{stat.display.label}</span>
              </div>
              <div className="quick-stat-bar">
                <div
                  className="quick-stat-bar-fill"
                  style={{
                    width: `${percentage}%`,
                    backgroundColor: stat.display.color,
                  }}
                />
              </div>
              <div className="quick-stat-count">{stat.count} 次</div>
            </div>
          )
        })}
      </div>
    </div>
  )
}

const DataAnalysisPage: React.FC = () => {
  const navigate = useNavigate()
  const { workoutData } = useWorkoutStore()

  // 统计数据
  const statistics = useMemo(() => {
    const totalCount = workoutData.workout_count
    const totalDuration = workoutData.workouts.reduce((sum, item) => sum + (item?.duration ?? 0), 0)
    const totalDistance = workoutData.workouts.reduce((sum, item) => sum + (item?.distance ?? 0), 0)
    const totalEnergy = workoutData.workouts.reduce((sum, item) => sum + (item?.energy ?? 0), 0)

    // 计算平均每次运动时长
    const avgDuration = totalCount > 0 ? totalDuration / totalCount : 0

    return {
      totalCount,
      totalDuration,
      totalDistance,
      totalEnergy,
      avgDuration,
    }
  }, [workoutData])

  // 如果没有数据，显示空状态
  if (!workoutData || workoutData.workout_count === 0 || workoutData.workouts.length === 0) {
    return (
      <div className="data-analysis-page">
        <div className="data-analysis-empty">
          <Empty
            description="暂无数据，请先上传健康数据文件"
            image={Empty.PRESENTED_IMAGE_SIMPLE}
          >
            <Button type="primary" onClick={() => navigate('/')}>
              前往上传页面
            </Button>
          </Empty>
        </div>
      </div>
    )
  }

  return (
    <div className="data-analysis-page">
      {/* 页面头部 */}
      <div className="page-header">
        <div className="page-header-content">
          <h1 className="page-title">健康数据分析中心</h1>
          <p className="page-subtitle">全面了解您的健康数据，发现运动规律</p>
        </div>
        <div className="page-header-actions">
          <Button onClick={() => navigate('/')}>返回上传</Button>
        </div>
      </div>

      {/* 关键指标区域 */}
      <Row gutter={[16, 16]} className="key-metrics-section">
        <Col xs={24} sm={12} lg={6}>
          <KeyMetricCard
            title="总运动次数"
            value={statistics.totalCount}
            icon={<TrophyOutlined />}
            color="#1890ff"
          />
        </Col>
        <Col xs={24} sm={12} lg={6}>
          <KeyMetricCard
            title="总运动时长"
            value={formatDuration(statistics.totalDuration)}
            icon={<ClockCircleOutlined />}
            color="#52c41a"
          />
        </Col>
        <Col xs={24} sm={12} lg={6}>
          <KeyMetricCard
            title="总运动距离"
            value={formatDistance(statistics.totalDistance)}
            icon={<SwapRightOutlined />}
            color="#722ed1"
          />
        </Col>
        <Col xs={24} sm={12} lg={6}>
          <KeyMetricCard
            title="总消耗能量"
            value={formatEnergy(statistics.totalEnergy)}
            icon={<FireOutlined />}
            color="#ff4d4f"
          />
        </Col>
      </Row>

      {/* 数据模块入口 */}
      <div className="data-modules-section">
        <h2 className="section-title">数据模块</h2>
        <Row gutter={[16, 16]}>
          <Col xs={24} sm={12} lg={8}>
            <DataModuleCard
              title="训练数据"
              description="查看详细的运动记录、统计分析和趋势图表"
              icon={<ThunderboltOutlined />}
              color="#1890ff"
              count={statistics.totalCount}
              onClick={() => navigate('/workoutDetail')}
            />
          </Col>
          <Col xs={24} sm={12} lg={8}>
            <DataModuleCard
              title="心率数据"
              description="分析心率变化趋势和运动强度分布"
              icon={<HeartOutlined />}
              color="#ff4d4f"
              count={0}
              onClick={() => {}}
              disabled
            />
          </Col>
          <Col xs={24} sm={12} lg={8}>
            <DataModuleCard
              title="睡眠数据"
              description="了解睡眠质量和作息规律"
              icon={<ClockCircleOutlined />}
              color="#722ed1"
              count={0}
              onClick={() => {}}
              disabled
            />
          </Col>
        </Row>
      </div>

      {/* 数据可视化区域 */}
      <Row gutter={[16, 16]} className="visualization-section">
        <Col xs={24} lg={12}>
          <Card className="visualization-card">
            <RecentActivityTimeline workouts={workoutData.workouts} />
          </Card>
        </Col>
        <Col xs={24} lg={12}>
          <Card className="visualization-card">
            <WorkoutTypeQuickStats workouts={workoutData.workouts} />
          </Card>
        </Col>
      </Row>
    </div>
  )
}

export default DataAnalysisPage
