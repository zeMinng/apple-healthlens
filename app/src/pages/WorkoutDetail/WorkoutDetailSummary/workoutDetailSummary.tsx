import React, { useMemo } from 'react'
import { Col, Row, Card, Flex, Timeline, Tag, Progress } from 'antd'
import {
  CalendarOutlined,
  BarChartOutlined,
  LineChartOutlined,
} from '@ant-design/icons'
import { floor, maxBy } from 'lodash-es'
import dayjs, { formatDuration,formatRelativeTime } from '@/plugins/dayJs'
import { WorkoutTypeDisplay, type Workout } from '@/type'
import type { EChartsOption } from 'echarts'
import Echart from '@/components/business/Echart'
import { useWorkoutStore } from '@/store/modules/healthStore'
import './workoutDetailSummary.scss'

/**
 * 最近活动
 */
const RecentActivities: React.FC = () => {
  const { workoutData } = useWorkoutStore()
  
  const recentWorkouts = useMemo(() => {
    return [...workoutData.workouts]
      .sort((a, b) => (dayjs(b.start_date || '').unix() - dayjs(a.start_date || '').unix()))
      .slice(0, 5)
  }, [workoutData])

  const TimelineChild = (workout: Workout) => {
    const display = WorkoutTypeDisplay[workout.workout_type || 'unknown'] || WorkoutTypeDisplay['unknown']
    return (
      <div className="timeline-item">
        <Flex justify="space-between" align="center">
          <Tag color={display.color} style={{ borderColor: display.color }}>
            {display.icon} {display.label}
          </Tag>
          <div className="timeline-time">{formatRelativeTime(workout.start_date || '')}</div>
        </Flex>
        <div className="timeline-detail">
          <span>训练时长: {formatDuration(workout.duration || 0)}</span>
          {workout.distance && workout.distance > 0 && (
            <span>距离: {floor(workout.distance, 2)}公里</span>
          )}
          <span>消耗: {floor(workout.energy || 0, 2)}千卡</span>        
        </div>
      </div>
    )
  }

  return (
    <Card>
      <Flex justify="space-between" align="center" className="summary-header" wrap="wrap">
        <div className="summary-title"><CalendarOutlined /> 最近活动</div>
      </Flex>

      <Timeline
        titleSpan="100px"
        items={recentWorkouts.map((workout) => ({
          // title: dayjs(workout.start_date).format('MM-DD HH:mm'),
          content: TimelineChild(workout),
        }))}
      />
    </Card>
  )
}

/**
 * 运行类型分布
 */
const TypeDistribution: React.FC = () => {
  const { workoutData: { workouts } } = useWorkoutStore()

  const typeStats = useMemo(() => {
    const stats: Record<string, number> = {}
    workouts.forEach((workout) => {
      // const label = getWorkoutLabel(workout.workout_type || 'unknown')
      const type = workout.workout_type || 'unknown'
      stats[type] = (stats[type] || 0) + 1
    })
    return Object.entries(stats)
      .map(([type, count]) => {
        const display = WorkoutTypeDisplay[type] || WorkoutTypeDisplay['unknown']
        return {
          type,
          count,
          display,
        }
      })
      .sort((a, b) => b.count - a.count)
      .slice(0, 6)
  }, [workouts])

  // const maxCount = Math.max(...typeStats.map(s => s.count), 1)
  const maxCount = maxBy(typeStats, 'count')?.count || 1

  return (
    <Card>
      <Flex justify="space-between" align="center" className="summary-header" wrap="wrap">
        <div className="summary-title"><BarChartOutlined /> 运行类型分布</div>
      </Flex>

      <div className="quick-stats-grid">
        {
          typeStats.map((stat) => {
            const percentage = floor((stat.count / maxCount) * 100, 2)
            return (
              <div key={stat.type} className="quick-stat-item">
                <div className="quick-stat-header">
                  <Flex justify="space-between" align="center">
                    <div className="">
                      <span className="quick-stat-icon" >
                        {stat.display.icon}
                      </span>
                      <span className="quick-stat-label">{stat.display.label}</span>
                    </div>
                    <div className="quick-stat-count">{stat.count} 次</div>
                  </Flex>
                </div>
                <Progress
                  percent={percentage}
                  // percentPosition={{ align: 'end', type: 'inner' }}
                  status="active"
                  strokeColor={stat.display.color}
                />
              </div>
            )
          })
        }
      </div>
      <div className="summary-tip">
        <div className="tip-title">* 仅统计所有训练记录中最高的前6种类型</div>
        <div className="tip-content">结语：你最喜欢的运动类型是 {typeStats[0].display.label}， 你最少的运动类型是 {typeStats[typeStats.length - 1].display.label}。</div>
      </div>
    </Card>
  )
}

/**
 * 最近30天趋势
 */
const ProgressOverTime: React.FC = () => {
  const { workoutData: { workouts } } = useWorkoutStore()

  const { xAxisData, countData, durationData } = useMemo(() => {
    // 最近 30 天区间（含今天）
    const DAYS = 14
    const endDay = dayjs().startOf('day')
    const startDay = endDay.subtract(DAYS - 1, 'day')

    const stats: Record<string, { count: number; duration: number }> = {}

    // 只统计最近 30 天内的记录
    workouts.forEach((workout) => {
      const startDate = workout.start_date ? dayjs(workout.start_date) : null
      if (!startDate) return
      if (startDate.isBefore(startDay) || startDate.isAfter(endDay)) return

      const key = startDate.format('YYYY-MM-DD')
      if (!stats[key]) {
        stats[key] = { count: 0, duration: 0 }
      }

      stats[key].count += 1
      stats[key].duration += workout.duration || 0
    })

    const xAxisData: (string)[] = []
    const countData: (number | null)[] = []
    const durationData: (number | null)[] = []

    // 在最近 30 天的区间内，从前往后扫一遍
    for (let i = 0; i < DAYS; i++) {
      const d = startDay.add(i, 'day')
      const key = d.format('YYYY-MM-DD')
      const stat = stats[key]

      // x轴保持完整，数据缺失则填 null，让折线断点、柱子留空
      xAxisData.push(d.format('MM-DD'))
      if (!stat) {
        countData.push(0)
        durationData.push(0)
        continue
      }

      countData.push(stat.count)
      durationData.push(Number((stat.duration / 60).toFixed(2))) // 分钟
    }

    return { xAxisData, countData, durationData }
  }, [workouts])

  // 柱子统一用蓝色渐变，折线统一用绿色
  const barGradientColor = {
    type: 'linear' as const,
    x: 0,
    y: 0,
    x2: 0,
    y2: 1,
    colorStops: [
      { offset: 0, color: '#7ec7ff' },
      { offset: 0.5, color: '#409EFF' },
      { offset: 1, color: '#1f78ff' },
    ],
  }
  const lineColor = '#67C23A'

  const RecentlyTimeOption: EChartsOption = {
    // 显式指定调色盘：第一个给柱子，第二个给折线
    // color: ['#409EFF', lineColor],
    grid: {
      top: '15%',
      left: '2%',
      right: '2%',
      bottom: '2%',
      containLabel: true
    },
    tooltip: {
      trigger: 'axis',
    },
    legend: {
      data: ['次数', '时长(分钟)'],
      top: 'top',
      textStyle: { fontSize: 14 }
    },
    yAxis: [
      // 左侧Y轴（次数）
      {
        type: 'value',
        // name: '次数',
        nameTextStyle: { color: '#409EFF', fontSize: 14, },
        axisLine: { lineStyle: { color: '#409EFF' } },
        axisLabel: { fontSize: 12, formatter: '{value} 次' },
        splitLine: { lineStyle: { color: 'rgba(255,255,255,0.1)', type: 'dashed', width: 1 } }
      },
      // 右侧Y轴（时长）
      {
        type: 'value',
        // name: '时长(分钟)',
        nameTextStyle: { color: '#67C23A', fontSize: 14, },
        boundaryGap: [0, '100%'],
        axisLine: { lineStyle: { color: '#67C23A' } },
        axisLabel: { fontSize: 12, formatter: '{value} 分钟' },
        splitLine: { lineStyle: { color: '#e0e0e0', type: 'dashed', width: 1 } },
        position: 'right'
      }
    ],
    xAxis: {
      type: 'category',
      data: xAxisData,
      axisLabel: { fontSize: 12 },
      axisPointer: { type: 'shadow'},
      minorTick: { lineStyle: { color: 'rgba(255,255,255,0.2)'} },
      // axisTick: { show: false }
    },
    series: [
      // 次数-柱状图
      {
        name: '次数',
        type: 'bar',
        yAxisIndex: 0,
        data: countData,
        barWidth: '40%',
        itemStyle: {
          color: barGradientColor,
          borderRadius: [4, 4, 0, 0]
        },
        label: { show: true, position: 'top', fontSize: 12 }
      },
      // 时长-折线图
      {
        name: '时长(分钟)',
        type: 'line',
        yAxisIndex: 1,
        data: durationData,
        // 折线主色固定为绿色
        lineStyle: { width: 3, color: lineColor },
        // symbol: 'circle',
        // symbolSize: 8,
        smooth: true,
        smoothMonotone: 'x',
        showSymbol: false,
        itemStyle: { color: lineColor },           // 点、图例 marker 颜色
        areaStyle: {
          // 透明 → 绿色的渐变阴影，避免覆盖太重
          color: {
            type: 'linear' as const,
            x: 0,
            y: 0,
            x2: 0,
            y2: 1,
            colorStops: [
              { offset: 0, color: 'rgba(103, 194, 58, 0.08)' },
              { offset: 1, color: 'rgba(103, 194, 58, 0.28)' },
            ],
          }
        },
      }
    ]
  }
        
  return (
    <Card>
      <Flex justify="space-between" align="center" className="summary-header" wrap="wrap">
        <div className="summary-title"><LineChartOutlined /> 最近14天趋势</div>
      </Flex>
      <div className="time-echart">
        <Echart option={RecentlyTimeOption} />
      </div>
    </Card>
  )
}

/**
 * 训练与练习详情页：摘要信息组件
 */
const WorkoutDetailSummary: React.FC = () => {
  return (
    <div className="workout-detail-summary">
      <Row gutter={[16, 16]}>
        <Col xs={24} md={12} lg={8}>
          <RecentActivities />
        </Col>
        <Col xs={24} md={12} lg={8}>
          <TypeDistribution />
        </Col>
        <Col xs={24} md={12} lg={8}>
          <ProgressOverTime />
        </Col>
      </Row>
    </div>
  )
}

export default WorkoutDetailSummary
