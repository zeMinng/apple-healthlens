import React, { useMemo, useState } from 'react'
import { Card,  Flex, Table, Tag, Tabs, DatePicker } from 'antd'
import { LineChartOutlined } from '@ant-design/icons'
import type { ColumnsType } from 'antd/es/table'
import type { EChartsOption } from 'echarts'
import { floor } from 'lodash-es'
import dayjs from '@/plugins/dayJs'
import type { Dayjs } from 'dayjs'
import Echart from '@/components/business/Echart'
import { useWorkoutStore } from '@/store/modules/healthStore'
import type { Workout, WorkoutType } from '@/type'
import { DailyComprehensiveEf } from '@/hooks/weight/useWeight'
import './trainingLoad.scss'

// EF 值评估标准
interface EFAssessment {
  range: string
  level: string
  suggestion: string
  color: string
}

const EF_ASSESSMENT_TABLE: EFAssessment[] = [
  {
    range: '< 1.0',
    level: '初学者或极低强度恢复',
    suggestion: '坚持基础有氧积累，心率控制在 Zone 2。',
    color: '#ff4d4f'
  },
  {
    range: '1.1 - 1.4',
    level: '中等水平 / 基础构建阶段',
    suggestion: '你的有氧系统正在稳步建立。',
    color: '#faad14'
  },
  {
    range: '1.5 - 2.0',
    level: '良好 / 高水平跑者',
    suggestion: '具备良好的有氧底子，可以应对长距离比赛。',
    color: '#52c41a'
  },
  {
    range: '> 2.0',
    level: '精英水平',
    suggestion: '心血管系统极其高效。',
    color: '#1890ff'
  }
]

// 常量定义
const DEFAULT_DAYS = 30
const MAX_DAYS = 365

// 提取所有训练中的跑步数据
const extractRunningData = (workouts: Workout[]) => {
  const type: WorkoutType = 'HKWorkoutActivityTypeRunning'
  const runningWorkouts = workouts.filter(workout => workout.workout_type === type)
  
  // 按照每日的跑步数据进行分组
  const runningDayData = runningWorkouts.reduce((acc: { [key: string]: Workout[] }, curr) => {
    const time = dayjs(curr.start_date).format('YYYY-MM-DD')
    if (!acc[time]) {
      acc[time] = []
    }
    acc[time].push(curr)
    return acc
  }, {})
  
  // 计算每日综合 EF 值
  const dailyEFMap: { [key: string]: number | null } = {}
  Object.keys(runningDayData).forEach(day => {
    dailyEFMap[day] = DailyComprehensiveEf(runningDayData[day])
  })
  
  return { runningDayData, dailyEFMap }
}

// 计算每日总里程
const calculateDailyDistance = (workouts: Workout[]): number => {
  return workouts.reduce((sum, workout) => sum + (workout.distance ?? 0), 0)
}

// 生成日期范围内的数据
const generateDateRangeData = (
  startDay: Dayjs,
  endDay: Dayjs,
  dailyEFMap: { [key: string]: number | null },
  runningDayData: { [key: string]: Workout[] }
) => {
  const xAxisData: string[] = []
  const efData: (number | null)[] = []
  const distanceData: number[] = []
  
  let currentDate = startDay.clone()
  const endTimestamp = endDay.valueOf()
  let dayCount = 0
  
  while (currentDate.valueOf() <= endTimestamp && dayCount < MAX_DAYS) {
    const key = currentDate.format('YYYY-MM-DD')
    xAxisData.push(key)
    efData.push(dailyEFMap[key] ?? 0)
    distanceData.push(calculateDailyDistance(runningDayData[key] || []))
    
    currentDate = currentDate.add(1, 'day')
    dayCount++
  }
  
  return { xAxisData, efData, distanceData }
}

/**
 * 训练负荷
 */
const TrainingLoad: React.FC = () => {
  const { workoutData: { workouts } } = useWorkoutStore()

  const { runningDayData, dailyEFMap } = extractRunningData(workouts)

  // 日期范围选择状态
  const [dateRange, setDateRange] = useState<[Dayjs | null, Dayjs | null] | null>(null)

  // 计算平均 EF 值
  const averageEF = useMemo(() => {
    const efValues = Object.values(dailyEFMap).filter((v): v is number => v !== null && v !== undefined && v > 0)
    if (efValues.length === 0) return null
    const sum = efValues.reduce((acc, val) => acc + val, 0)
    return sum / efValues.length
  }, [dailyEFMap])

  // 根据平均 EF 值获取当前评估
  const currentAssessment = useMemo(() => {
    if (averageEF === null) return null
    if (averageEF < 1.0) return EF_ASSESSMENT_TABLE[0]
    if (averageEF <= 1.4) return EF_ASSESSMENT_TABLE[1]
    if (averageEF <= 2.0) return EF_ASSESSMENT_TABLE[2]
    return EF_ASSESSMENT_TABLE[3]
  }, [averageEF])

  // 评估表列定义
  const assessmentColumns: ColumnsType<EFAssessment> = [
    {
      title: 'EF 值区间',
      dataIndex: 'range',
      key: 'range',
      width: 120,
      render: (text: string, record: EFAssessment) => (
        <Tag color={record.color}>{text}</Tag>
      )
    },
    {
      title: '体能评估',
      dataIndex: 'level',
      key: 'level',
      width: 200
    },
    {
      title: '建议动作',
      dataIndex: 'suggestion',
      key: 'suggestion',
      ellipsis: true
    }
  ]

  // 计算日期范围
  const dateRangeConfig = useMemo(() => {
    let startDay: Dayjs
    let endDay: Dayjs
    
    if (dateRange?.[0] && dateRange?.[1]) {
      startDay = dateRange[0].startOf('day')
      endDay = dateRange[1].startOf('day')
    } else {
      endDay = dayjs().startOf('day')
      startDay = endDay.subtract(DEFAULT_DAYS - 1, 'day')
    }

    // 确保 startDay <= endDay
    if (startDay.valueOf() > endDay.valueOf()) {
      [startDay, endDay] = [endDay, startDay]
    }
    
    return { startDay, endDay }
  }, [dateRange])

  // 生成图表数据
  const chartData = useMemo(() => {
    return generateDateRangeData(
      dateRangeConfig.startDay,
      dateRangeConfig.endDay,
      dailyEFMap,
      runningDayData
    )
  }, [dateRangeConfig, dailyEFMap, runningDayData])

  const trainingLoadOption: EChartsOption = useMemo(() => {
    const { xAxisData, efData, distanceData } = chartData

    return {
      grid: {
        top: '15%',
        left: '2%',
        right: '2%',
        bottom: '2%',
        containLabel: true
      },
      tooltip: {
        trigger: 'axis',
        formatter: (params: any) => {
          if (!params?.length) return ''
          
          const param = params[0]
          let result = `${param.axisValue}<br/>`
          
          params.forEach((item: any) => {
            const value = item.value
            if (value !== null && value !== undefined && value !== 0) {
              const formattedValue = typeof value === 'number' ? floor(value, 2) : value
              result += `${item.marker}${item.seriesName}: ${formattedValue}`
              if (item.seriesName === '每日总里程') {
                result += ' /公里'
              }
              result += '<br/>'
            }
          })
          
          return result
        }
      },
      legend: {
        data: ['每日综合 EF 值', '每日总里程'],
        top: 'top',
        textStyle: { fontSize: 14 }
      },
      xAxis: {
        type: 'category',
        data: xAxisData.map(date => dayjs(date).format('MM-DD')),
        axisLabel: {
          fontSize: 12,
          rotate: xAxisData.length > 30 ? 45 : 0,
          interval: 'auto'
        },
        axisPointer: { type: 'shadow'},
      },
      yAxis: [
        {
          type: 'value',
          name: 'EF 值',
          position: 'left',
          axisLabel: { 
            fontSize: 12, 
            formatter: (value: number) => { 
              return floor(value, 4).toString() 
            } 
          },
          splitLine: { 
            lineStyle: { color: '#e0e0e0', type: 'dashed', width: 1 } 
          },
        },
        {
          type: 'value',
          name: '里程 (公里)',
          position: 'right',
          axisLabel: { 
            fontSize: 12,
            formatter: (value: number) => {
              return `${value} km`
            }
          },
          splitLine: {
            show: false
          }
        }
      ],
      series: [
        {
          name: '每日综合 EF 值',
          type: 'line',
          yAxisIndex: 0,
          smooth: true,
          showSymbol: false,
          data: efData,
          connectNulls: false, // 不连接null值，实现断点效果
          lineStyle: {
            color: '#1890ff'
          },
          itemStyle: {
            color: '#1890ff'
          },
          areaStyle: {
            color: {
              type: 'linear',
              x: 0,
              y: 0,
              x2: 0,
              y2: 1,
              colorStops: [
                {
                  offset: 0,
                  color: 'rgba(24, 144, 255, 0.3)'
                },
                {
                  offset: 1,
                  color: 'rgba(24, 144, 255, 0.1)'
                }
              ]
            }
          }
        },
        {
          name: '每日总里程',
          type: 'bar',
          yAxisIndex: 1,
          data: distanceData,
          itemStyle: {
            color: '#52c41a',
            borderRadius: [4, 4, 0, 0]
          },
          barWidth: '60%'
        }
      ]
    }
  }, [chartData])

  return (
    <Card className="training-load-card">
      <Flex justify="space-between" align="center" className="efficiency-header" wrap="wrap">
        <div className="efficiency-title">
          <LineChartOutlined /> 训练负荷
        </div>
        <div className="efficiency-desc">基于跑步训练记录，按天观察同等效率下平均心率的下降趋势</div>
      </Flex>

      <Flex justify="space-between" align="center" style={{ marginBottom: '16px', flexWrap: 'wrap', gap: '12px' }}>
        <div style={{ flex: 1, minWidth: '200px' }}></div>
        <DatePicker.RangePicker
          value={dateRange}
          onChange={(dates) => setDateRange(dates)}
          format="YYYY-MM-DD"
          placeholder={['开始日期', '结束日期']}
          allowClear
          style={{ width: '100%', maxWidth: '320px' }}
        />
      </Flex>

      <div className="summary-echart">
        <Echart
          option={trainingLoadOption}
        />
      </div>

      <div className="ef-assessment-section">
        <Tabs
          defaultActiveKey="assessment"
          items={[
            {
              key: 'assessment',
              label: 'EF 值评估标准',
              children: (
                <div>
                  {averageEF !== null && currentAssessment && (
                    <div className="current-assessment" style={{ marginBottom: '16px' }}>
                      <span className="current-label">当前平均 EF 值：</span>
                      <Tag color={currentAssessment.color} style={{ fontSize: '14px', padding: '4px 12px' }}>
                        {floor(averageEF, 4)}
                      </Tag>
                      <span className="current-level" style={{ marginLeft: '12px', color: currentAssessment.color }}>
                        {currentAssessment.level}
                      </span>
                    </div>
                  )}
                  <Table
                    columns={assessmentColumns}
                    dataSource={EF_ASSESSMENT_TABLE}
                    rowKey={(record) => record.range}
                    pagination={false}
                    size="small"
                    bordered
                  />
                </div>
              )
            },
            {
              key: 'formula',
              label: '计算公式',
              children: (
                <div style={{ padding: '20px 0' }}>
                  <div style={{ marginBottom: '24px' }}>
                    <h4 style={{ marginBottom: '16px', fontSize: '16px', fontWeight: 600 }}>每日综合 EF 计算公式</h4>
                    <div 
                      style={{ 
                        backgroundColor: '#f5f5f5',
                        padding: '24px',
                        borderRadius: '8px',
                        textAlign: 'center',
                        fontSize: '18px',
                        fontFamily: 'serif',
                        lineHeight: '2',
                        marginBottom: '16px'
                      }}
                    >
                      <div style={{ marginBottom: '8px' }}>
                        <span style={{ fontSize: '16px' }}>每日综合 EF</span> = 
                      </div>
                      <div style={{ 
                        borderTop: '1px solid #d9d9d9',
                        borderBottom: '1px solid #d9d9d9',
                        padding: '12px 0',
                        margin: '8px 0'
                      }}>
                        <div style={{ marginBottom: '4px' }}>
                          (S<sub>1</sub> × D<sub>1</sub>) + (S<sub>2</sub> × D<sub>2</sub>) + ...
                        </div>
                        <div style={{ 
                          borderTop: '1px solid #d9d9d9',
                          paddingTop: '4px',
                          marginTop: '4px'
                        }}>
                          (H<sub>1</sub> × D<sub>1</sub>) + (H<sub>2</sub> × D<sub>2</sub>) + ...
                        </div>
                      </div>
                    </div>
                  </div>
                  
                  <div style={{ backgroundColor: '#fafafa', padding: '16px', borderRadius: '6px' }}>
                    <h5 style={{ marginBottom: '12px', fontSize: '14px', fontWeight: 600 }}>参数说明：</h5>
                    <ul style={{ margin: 0, paddingLeft: '20px', lineHeight: '1.8' }}>
                      <li><strong>S</strong>：速度 (Speed)，单位：米/秒</li>
                      <li><strong>H</strong>：心率 (Heart Rate)，单位：次/分</li>
                      <li><strong>D</strong>：距离 (Distance)，单位：米</li>
                      <li><strong>下标 1, 2, ...</strong>：表示同一天内的多次跑步训练</li>
                    </ul>
                  </div>
                  
                  <div style={{ marginTop: '16px', padding: '12px', backgroundColor: '#e6f7ff', borderRadius: '6px', border: '1px solid #91d5ff' }}>
                    <div style={{ fontSize: '13px', color: '#0050b3', lineHeight: '1.6' }}>
                      <strong>说明：</strong>当一天内有多条跑步记录时，按照距离加权的方式计算综合 EF 值。
                      分子是所有训练的速度与距离乘积之和，分母是所有训练的心率与距离乘积之和。
                    </div>
                  </div>
                </div>
              )
            }
          ]}
        />
      </div>
    </Card>
  )
}

export default TrainingLoad
