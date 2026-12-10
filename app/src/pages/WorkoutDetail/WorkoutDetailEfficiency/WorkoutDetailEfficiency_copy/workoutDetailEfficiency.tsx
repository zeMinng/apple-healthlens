import React, { useMemo } from 'react'
import { Card, Flex } from 'antd'
import { LineChartOutlined } from '@ant-design/icons'
import type { EChartsOption } from 'echarts'
import { floor } from 'lodash-es'
import dayjs from '@/plugins/dayJs'
import Echart from '@/components/business/Echart'
import { useWorkoutStore } from '@/store/modules/healthStore'
import type { Workout } from '@/type'
import './workoutDetailEfficiency.scss'

interface DailyStat {
  dateKey: string
  energy: number            // 当天总消耗千卡
  durationSec: number       // 当天总训练时长（秒）
  efficiency: number        // 当天减脂效率：千卡 / 分钟
  avgHeartRate: number | null // 当天平均心率（按时长加权）
}

const calcDailyStats = (workouts: Workout[], days: number): {
  xAxis: string[]
  efficiencyData: (number | null)[]
  heartRateData: (number | null)[]
  energyData: (number | null)[]
} => {
  const endDay = dayjs().startOf('day')
  const startDay = endDay.subtract(days - 1, 'day')

  const map: Record<string, { energy: number; durationSec: number; hrWeighted: number; hrWeight: number }> = {}

  workouts.forEach((w) => {
    if (!w.start_date) return
    const d = dayjs(w.start_date)
    if (d.isBefore(startDay) || d.isAfter(endDay)) return

    const key = d.format('YYYY-MM-DD')
    if (!map[key]) {
      map[key] = { energy: 0, durationSec: 0, hrWeighted: 0, hrWeight: 0 }
    }

    const energy = w.energy || 0
    const durationSec = w.duration || 0
    map[key].energy += energy
    map[key].durationSec += durationSec

    const avgHr = w.statistics?.heart_rate?.average
    if (avgHr && durationSec > 0) {
      map[key].hrWeighted += avgHr * durationSec
      map[key].hrWeight += durationSec
    }
  })

  const xAxis: string[] = []
  const efficiencyData: (number | null)[] = []
  const heartRateData: (number | null)[] = []
  const energyData: (number | null)[] = []

  for (let i = 0; i < days; i++) {
    const d = startDay.add(i, 'day')
    const key = d.format('YYYY-MM-DD')
    const stat = map[key]

    xAxis.push(d.format('MM-DD'))

    if (!stat) {
      efficiencyData.push(null)
      heartRateData.push(null)
      energyData.push(null)
      continue
    }

    const minutes = stat.durationSec / 60
    const efficiency = minutes > 0 ? stat.energy / minutes : 0
    const hr =
      stat.hrWeight > 0 ? stat.hrWeighted / stat.hrWeight : null

    efficiencyData.push(Number(floor(efficiency, 2)))
    heartRateData.push(hr ? Number(floor(hr, 0)) : null)
    energyData.push(Number(floor(stat.energy, 0)))
  }

  return { xAxis, efficiencyData, heartRateData, energyData }
}

const calcWeekMonthLoad = (workouts: Workout[]) => {
  const now = dayjs()

  let weekEnergy = 0
  let weekDurationSec = 0
  let monthEnergy = 0
  let monthDurationSec = 0

  workouts.forEach((w) => {
    if (!w.start_date) return
    const d = dayjs(w.start_date)

    if (d.isSame(now, 'week')) {
      weekEnergy += w.energy || 0
      weekDurationSec += w.duration || 0
    }

    if (d.isSame(now, 'month')) {
      monthEnergy += w.energy || 0
      monthDurationSec += w.duration || 0
    }
  })

  const toMinutes = (sec: number) => Number(floor(sec / 60, 1))

  return {
    weekEnergy: Number(floor(weekEnergy, 0)),
    weekDurationMin: toMinutes(weekDurationSec),
    monthEnergy: Number(floor(monthEnergy, 0)),
    monthDurationMin: toMinutes(monthDurationSec),
  }
}

const WorkoutDetailEfficiency: React.FC = () => {
  const { workoutData: { workouts } } = useWorkoutStore()

  const {
    xAxis,
    efficiencyData,
    heartRateData,
    energyData,
  } = useMemo(() => calcDailyStats(workouts, 30), [workouts])

  const {
    weekEnergy,
    weekDurationMin,
    monthEnergy,
    monthDurationMin,
  } = useMemo(() => calcWeekMonthLoad(workouts), [workouts])

  const option: EChartsOption = useMemo(() => {
    const efficiencyColor = '#34c759'
    const heartRateColor = '#ff4d4f'
    const energyBarColor = {
      type: 'linear',
      x: 0,
      y: 0,
      x2: 0,
      y2: 1,
      colorStops: [
        { offset: 0, color: '#ffd666' },
        { offset: 1, color: '#fa8c16' },
      ],
    } as const

    return {
      grid: {
        top: '18%',
        left: '2%',
        right: '2%',
        bottom: '6%',
        containLabel: true,
      },
      tooltip: {
        trigger: 'axis',
      },
      legend: {
        data: ['日减脂效率(千卡/分钟)', '平均心率(次/分)', '总消耗(千卡)'],
        top: 0,
      },
      xAxis: {
        type: 'category',
        data: xAxis,
        axisLabel: { fontSize: 12 },
      },
      yAxis: [
        {
          type: 'value',
          name: '减脂效率',
          axisLabel: { formatter: '{value} 千卡/分' },
          splitLine: {
            lineStyle: {
              type: 'dashed',
              color: 'rgba(0,0,0,0.06)',
            },
          },
        },
        {
          type: 'value',
          name: '平均心率',
          axisLabel: { formatter: '{value} 次/分' },
          position: 'right',
          splitLine: { show: false },
        },
      ],
      series: [
        {
          name: '总消耗(千卡)',
          type: 'bar',
          data: energyData,
          yAxisIndex: 0,
          barWidth: '40%',
          itemStyle: {
            // color: energyBarColor,
            borderRadius: [4, 4, 0, 0],
          },
        },
        {
          name: '日减脂效率(千卡/分钟)',
          type: 'line',
          data: efficiencyData,
          yAxisIndex: 0,
          smooth: true,
          lineStyle: { width: 3, color: efficiencyColor },
          // itemStyle: { color: efficiencyColor },
          showSymbol: false,
        },
        {
          name: '平均心率(次/分)',
          type: 'line',
          data: heartRateData,
          yAxisIndex: 1,
          smooth: true,
          lineStyle: { width: 2, color: heartRateColor },
          // itemStyle: { color: heartRateColor },
          showSymbol: false,
        },
      ],
    }
  }, [xAxis, efficiencyData, heartRateData, energyData])

  return (
    <div className="workout-detail-efficiency">
      <Card>
        <Flex justify="space-between" align="center" className="efficiency-header" wrap="wrap">
          <div className="efficiency-title">
            <LineChartOutlined /> 脂肪燃烧效率 & 训练负荷
          </div>
          <div className="efficiency-desc">
            基于 Apple Watch 训练记录，按天聚合「消耗千卡」与「训练时长」，计算日减脂效率，并结合平均心率观察同等效率下心率是否下降。
          </div>
        </Flex>

        <div className="efficiency-summary">
          <div className="summary-item">
            <div className="summary-label">本周总训练负荷</div>
            <div className="summary-value">
              <span className="summary-number">{weekEnergy}</span>
              <span className="summary-unit"> 千卡</span>
            </div>
            <div className="summary-sub">
              训练时长约 {weekDurationMin} 分钟，可对照你的「每周目标」判断是否达标。
            </div>
          </div>
          <div className="summary-item">
            <div className="summary-label">本月累计负荷</div>
            <div className="summary-value">
              <span className="summary-number">{monthEnergy}</span>
              <span className="summary-unit"> 千卡</span>
            </div>
            <div className="summary-sub">
              训练时长约 {monthDurationMin} 分钟，用于评估增肌 / 减脂 / 维持健康目标的长期达成度。
            </div>
          </div>
        </div>

        <div className="efficiency-chart">
          <Echart option={option} />
        </div>

        <div className="efficiency-tip">
          在相近的「日减脂效率」水平下，如果对应的平均心率随时间逐步下降，一般意味着你的心肺能力与训练效率正在提升。
        </div>
      </Card>
    </div>
  )
}

export default WorkoutDetailEfficiency
