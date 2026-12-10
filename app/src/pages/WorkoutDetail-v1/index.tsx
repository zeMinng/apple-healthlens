import React, { useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Card, Statistic, Table, Button, Empty, Row, Col, Space, Tag, Tabs, Input, Select } from 'antd'
import type { ColumnsType } from 'antd/es/table'
import { ArrowLeftOutlined, FireOutlined, ClockCircleOutlined, TrophyOutlined, SwapRightOutlined, SearchOutlined, BarChartOutlined, LineChartOutlined } from '@ant-design/icons'
import dayjs from '@/plugins/dayJs'
import { useWorkoutStore } from '@/store/modules/healthStore'
import { getWorkoutLabel, WorkoutTypeDisplay } from '@/type' 
import type { WorkoutResponse, Workout, WorkoutType } from '@/type'

import './index.scss'

const { Search } = Input
const { Option } = Select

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
  return `${(meters).toFixed(2)} 公里`
}

/** 格式化日期 */
const formatDate = (dateString: string): string => {
  const date = new Date(dateString)
  return date.toLocaleString('zh-CN', {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
  })
}

/** 格式化卡路里 */
const formatEnergy = (calories: number): string => {
  return `${Math.round(calories)} 大卡`
}

/** 运动类型分布组件 */
const WorkoutTypeDistribution: React.FC<{ workouts: Workout[] }> = ({ workouts }) => {
  const typeStats = useMemo(() => {
    const stats: Record<string, { count: number; totalDuration: number; totalDistance: number; totalEnergy: number }> = {}
    
    workouts.forEach(workout => {
      const type = workout.workout_type || 'unknown'
      if (!stats[type]) {
        stats[type] = { count: 0, totalDuration: 0, totalDistance: 0, totalEnergy: 0 }
      }
      stats[type].count++
      stats[type].totalDuration += workout.duration || 0
      stats[type].totalDistance += workout.distance || 0
      stats[type].totalEnergy += workout.energy || 0
    })

    return Object.entries(stats)
      .map(([type, data]) => ({
        type,
        ...data,
        display: WorkoutTypeDisplay[type] || WorkoutTypeDisplay['unknown'],
      }))
      .sort((a, b) => b.count - a.count)
      .slice(0, 10) // 只显示前10种
  }, [workouts])

  const maxCount = Math.max(...typeStats.map(s => s.count), 1)

  return (
    <div className="workout-type-distribution">
      <h3 className="distribution-title">
        <BarChartOutlined /> 运动类型分布
      </h3>
      <div className="distribution-list">
        {typeStats.map((stat) => {
          const percentage = (stat.count / maxCount) * 100
          return (
            <div key={stat.type} className="distribution-item">
              <div className="distribution-item-header">
                <span className="distribution-item-icon" style={{ color: stat.display.color }}>
                  {stat.display.icon}
                </span>
                <span className="distribution-item-label">{stat.display.label}</span>
                <span className="distribution-item-count">{stat.count} 次</span>
              </div>
              <div className="distribution-item-bar">
                <div 
                  className="distribution-item-bar-fill" 
                  style={{ 
                    width: `${percentage}%`,
                    backgroundColor: stat.display.color,
                  }}
                />
              </div>
              <div className="distribution-item-stats">
                <span>时长: {formatDuration(stat.totalDuration)}</span>
                {stat.totalDistance > 0 && <span>距离: {formatDistance(stat.totalDistance)}</span>}
                <span>消耗: {formatEnergy(stat.totalEnergy)}</span>
              </div>
            </div>
          )
        })}
      </div>
    </div>
  )
}

/** 时间趋势组件 */
const TimeTrendChart: React.FC<{ workouts: Workout[] }> = ({ workouts }) => {
  const trendData = useMemo(() => {
    const data: Record<string, { count: number; totalDuration: number; totalEnergy: number }> = {}
    
    workouts.forEach(workout => {
      if (!workout.start_date) return
      const date = dayjs(workout.start_date).format('YYYY-MM-DD')
      if (!data[date]) {
        data[date] = { count: 0, totalDuration: 0, totalEnergy: 0 }
      }
      data[date].count++
      data[date].totalDuration += workout.duration || 0
      data[date].totalEnergy += workout.energy || 0
    })

    return Object.entries(data)
      .map(([date, stats]) => ({ date, ...stats }))
      .sort((a, b) => dayjs(a.date).unix() - dayjs(b.date).unix())
      .slice(-30) // 最近30天
  }, [workouts])

  const maxCount = Math.max(...trendData.map(d => d.count), 1)
  const maxDuration = Math.max(...trendData.map(d => d.totalDuration), 1)

  return (
    <div className="time-trend-chart">
      <h3 className="trend-title">
        <LineChartOutlined /> 最近30天运动趋势
      </h3>
      <div className="trend-chart-container">
        {trendData.map((item) => {
          const countPercentage = (item.count / maxCount) * 100
          const durationPercentage = (item.totalDuration / maxDuration) * 100
          return (
            <div key={item.date} className="trend-chart-item">
              <div className="trend-chart-date">{dayjs(item.date).format('MM/DD')}</div>
              <div className="trend-chart-bars">
                <div className="trend-chart-bar-group">
                  <div className="trend-chart-bar-label">次数</div>
                  <div className="trend-chart-bar">
                    <div 
                      className="trend-chart-bar-fill trend-chart-bar-fill--count"
                      style={{ height: `${countPercentage}%` }}
                    />
                  </div>
                  <div className="trend-chart-bar-value">{item.count}</div>
                </div>
                <div className="trend-chart-bar-group">
                  <div className="trend-chart-bar-label">时长</div>
                  <div className="trend-chart-bar">
                    <div 
                      className="trend-chart-bar-fill trend-chart-bar-fill--duration"
                      style={{ height: `${durationPercentage}%` }}
                    />
                  </div>
                  <div className="trend-chart-bar-value">{formatDuration(item.totalDuration)}</div>
                </div>
              </div>
            </div>
          )
        })}
      </div>
    </div>
  )
}

const WorkoutDetailPage: React.FC = () => {
  const navigate = useNavigate()
  const { workoutData } = useWorkoutStore()
  const [searchText, setSearchText] = useState('')
  const [selectedType, setSelectedType] = useState<string>('all')
  const [activeTab, setActiveTab] = useState('workout')

  // 统计数据
  const statistics = useMemo(() => {
    const totalCount = workoutData.workout_count
    const totalDuration = workoutData.workouts.reduce((sum, item) => sum + (item?.duration ?? 0), 0)
    const totalDistance = workoutData.workouts.reduce((sum, item) => sum + (item?.distance ?? 0), 0)
    const totalEnergy = workoutData.workouts.reduce((sum, item) => sum + (item?.energy ?? 0), 0)

    return {
      totalCount,
      totalDuration,
      totalDistance,
      totalEnergy,
    }
  }, [workoutData])

  // 过滤后的数据
  const filteredWorkouts = useMemo(() => {
    let filtered = [...workoutData.workouts].reverse()

    // 按类型筛选
    if (selectedType !== 'all') {
      filtered = filtered.filter(w => w.workout_type === selectedType)
    }

    // 按搜索文本筛选
    if (searchText) {
      const lowerSearch = searchText.toLowerCase()
      filtered = filtered.filter(w => {
        const typeLabel = getWorkoutLabel(w.workout_type || '', false).toLowerCase()
        return typeLabel.includes(lowerSearch)
      })
    }

    return filtered
  }, [workoutData.workouts, selectedType, searchText])

  // 获取所有运动类型（用于筛选器）
  const workoutTypes = useMemo(() => {
    const types = new Set<string>()
    workoutData.workouts.forEach(w => {
      if (w.workout_type) types.add(w.workout_type)
    })
    return Array.from(types)
  }, [workoutData.workouts])

  // 表格列定义
  const columns: ColumnsType<Workout> = [
    {
      title: '类型',
      dataIndex: 'workout_type',
      key: 'workout_type',
      width: 140,
      render: (type: string) => {
        const display = WorkoutTypeDisplay[type] || WorkoutTypeDisplay['unknown']
        return (
          <Tag color={display.color} style={{ borderColor: display.color }}>
            {display.icon} {display.label}
          </Tag>
        )
      },
    },
    {
      title: '开始时间',
      dataIndex: 'start_date',
      key: 'start_date',
      width: 180,
      render: (date: string) => formatDate(date),
      sorter: (a, b) => dayjs(a.start_date || '').unix() - dayjs(b.start_date || '').unix(),
    },
    {
      title: '结束时间',
      dataIndex: 'end_date',
      key: 'end_date',
      width: 180,
      render: (date: string) => formatDate(date),
    },
    {
      title: '时长',
      dataIndex: 'duration',
      key: 'duration',
      width: 120,
      render: (duration: number) => formatDuration(duration),
      sorter: (a, b) => (a.duration || 0) - (b.duration || 0),
    },
    {
      title: '距离',
      dataIndex: 'distance',
      key: 'distance',
      width: 120,
      render: (distance: number) => distance > 0 ? formatDistance(distance) : '-',
      sorter: (a, b) => (a.distance || 0) - (b.distance || 0),
    },
    {
      title: '消耗',
      dataIndex: 'energy',
      key: 'energy',
      width: 100,
      render: (energy: number) => formatEnergy(energy),
      sorter: (a, b) => (a.energy || 0) - (b.energy || 0),
    },
  ]

  // 如果没有数据，显示空状态
  if (!workoutData || workoutData.workout_count === 0 || workoutData.workouts.length === 0) {
    return (
      <div className="health-data-page">
        <div className="health-data-empty">
          <Empty
            description="暂无数据"
            image={Empty.PRESENTED_IMAGE_SIMPLE}
          >
            <Button type="primary" icon={<ArrowLeftOutlined />} onClick={() => navigate('/')}>
              返回上传页面
            </Button>
          </Empty>
        </div>
      </div>
    )
  }

  const tabItems = [
    {
      key: 'workout',
      label: '训练数据',
      children: (
        <div className="workout-tab-content">
          {/* 统计卡片 */}
          <Row gutter={[16, 16]} className="statistics-cards">
            <Col xs={24} sm={12} md={6}>
              <Card className="stat-card stat-card--count">
                <Statistic
                  title="总次数"
                  value={statistics.totalCount}
                  prefix={<TrophyOutlined />}
                />
              </Card>
            </Col>
            <Col xs={24} sm={12} md={6}>
              <Card className="stat-card stat-card--duration">
                <Statistic
                  title="总时长"
                  value={formatDuration(statistics.totalDuration)}
                  prefix={<ClockCircleOutlined />}
                />
              </Card>
            </Col>
            <Col xs={24} sm={12} md={6}>
              <Card className="stat-card stat-card--distance">
                <Statistic
                  title="总距离"
                  value={formatDistance(statistics.totalDistance)}
                  prefix={<SwapRightOutlined />}
                />
              </Card>
            </Col>
            <Col xs={24} sm={12} md={6}>
              <Card className="stat-card stat-card--energy">
                <Statistic
                  title="总消耗"
                  value={formatEnergy(statistics.totalEnergy)}
                  prefix={<FireOutlined />}
                />
              </Card>
            </Col>
          </Row>

          {/* 可视化图表区域 */}
          <Row gutter={[16, 16]} className="visualization-section">
            <Col xs={24} lg={12}>
              <Card className="visualization-card">
                <WorkoutTypeDistribution workouts={workoutData.workouts} />
              </Card>
            </Col>
            <Col xs={24} lg={12}>
              <Card className="visualization-card">
                <TimeTrendChart workouts={workoutData.workouts} />
              </Card>
            </Col>
          </Row>

          {/* 数据表格 */}
          <Card className="data-table-card">
            <div className="table-header">
              <h3 className="table-title">训练记录</h3>
              <div className="table-filters">
                <Select
                  value={selectedType}
                  onChange={setSelectedType}
                  style={{ width: 180 }}
                  placeholder="筛选运动类型"
                >
                  <Option value="all">全部类型</Option>
                  {workoutTypes.map(type => {
                    const display = WorkoutTypeDisplay[type] || WorkoutTypeDisplay['unknown']
                    return (
                      <Option key={type} value={type}>
                        {display.icon} {display.label}
                      </Option>
                    )
                  })}
                </Select>
                <Search
                  placeholder="搜索运动类型"
                  allowClear
                  value={searchText}
                  onChange={(e) => setSearchText(e.target.value)}
                  style={{ width: 200 }}
                  prefix={<SearchOutlined />}
                />
              </div>
            </div>
            <Table
              columns={columns}
              dataSource={filteredWorkouts}
              rowKey={(record, index) => `${record.workout_type}_${record.start_date}_${index}`}
              pagination={{
                pageSize: 10,
                showSizeChanger: true,
                showTotal: (total) => `共 ${total} 条记录`,
              }}
              scroll={{ x: 'max-content' }}
            />
          </Card>
        </div>
      ),
    },
  ]

  return (
    <div className="health-data-page">
      <div className="health-data-header">
        <Button 
          icon={<ArrowLeftOutlined />} 
          onClick={() => navigate('/dataAnalysis')}
          className="back-button"
        >
          返回
        </Button>
        <h1 className="page-title">训练数据分析结果</h1>
      </div>

      <Tabs
        activeKey={activeTab}
        onChange={setActiveTab}
        items={tabItems}
        className="health-data-tabs"
      />
    </div>
  )
}

export default WorkoutDetailPage
